import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { endTime, generateRows, isDate, isTime, scheduleRows } from './scheduling.mjs';
import { campaignErrors, durations, emailValid, setupErrors, textValid, uniqueList } from './validation.mjs';

const dataFile = new URL('./data/seed.json', import.meta.url);
const { now: startTime, users, campaign, setup: initialSetup, applications } = JSON.parse(await readFile(dataFile, 'utf8'));
const sample = await readFile(new URL('./data/sample-cv.pdf', import.meta.url));
const mode = process.env.MOCK_MODE ?? 'normal';
const port = Number(process.env.PORT ?? 3001);
const uploads = new Map();
let now = startTime;
let published = campaign;
let draft = structuredClone(campaign);
let setup = initialSetup;
let schedule = null;
let closed = false;
let interviewsComplete = false;
const maxFile = 5 * 1024 * 1024;

class ApiError extends Error {
  constructor(status, code, message, fields = {}, details = {}) {
    super(message);
    this.status = status;
    this.body = { error: { code, message, fields, details } };
  }
}

const fail = (...args) => { throw new ApiError(...args); };
const validate = (fields) => {
  if (Object.keys(fields).length) fail(400, 'validation', 'Check the highlighted fields.', fields);
};
const confirmed = () => schedule?.status === 'confirmed';
const accepting = () => !closed && published.opensAt <= now && now < published.closesAt;
const locked = () => { if (confirmed()) fail(409, 'locked', 'The schedule is confirmed.'); };
const missing = () => fail(404, 'not_found', 'The requested record was not found.');
const result = (body, status = 200) => ({ body, status });
const draftResult = () => result({ campaign: draft, confirmed: confirmed(), accepting: accepting(), now });
const scheduleResult = (value = schedule) => result({ schedule: value, setup });

async function payload(req, multipart = false) {
  const parts = [];
  let length = 0;
  const limit = multipart ? maxFile + 256 * 1024 : 1024 * 1024;
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    length += part.length;
    if (length > limit) {
      req.resume();
      if (multipart) validate({ cv: 'Choose a PDF no larger than 5 MB.' });
      fail(413, 'too_large', 'The request is too large.');
    }
    parts.push(part);
  }
  try {
    const body = Buffer.concat(parts);
    if (multipart) {
      const form = await new Response(body, { headers: { 'Content-Type': req.headers['content-type'] ?? '' } }).formData();
      return Object.fromEntries(form.entries());
    }
    const parsed = JSON.parse(body.toString('utf8'));
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error();
    return parsed;
  } catch {
    if (multipart) validate({ cv: 'Submit a multipart form containing the CV.' });
    fail(400, 'bad_body', 'Send a JSON object.');
  }
}

function requireRole(req, ...roles) {
  const user = users.find((candidate) => req.headers.authorization === 'Bearer demo-' + candidate.id);
  if (!user) fail(401, 'sign_in', 'Sign in to continue.');
  if (!roles.includes(user.role)) fail(403, 'forbidden', 'This account cannot access that resource.');
  return user;
}

function interviewFor(app) {
  if (!confirmed()) return null;
  const row = schedule.rows.find((item) => item.applicationId === app.id);
  if (!row) return null;
  return { date: schedule.date, start: row.start, end: endTime(row.start, schedule.duration),
    room: setup.rooms.find((room) => room.id === row.roomId).name,
    interviewer: setup.interviewers.find((person) => person.id === row.interviewerId).name,
    interviewerId: row.interviewerId };
}
function assertReadable(user, app) {
  if (user.role === 'interviewer' && !confirmed()) {
    fail(409, 'not_confirmed', 'Interviews open to interviewers once the schedule is confirmed.');
  }
  if (!canRead(user, app)) fail(403, 'forbidden', 'You do not have access to this application.');
}
function canRead(user, app) {
  return user.role === 'executive' || (user.role === 'applicant' && app.ownerId === user.id) ||
    (user.role === 'interviewer' && interviewFor(app)?.interviewerId === user.id);
}
function viewApplication(user, app) {
  const { ownerId, note, decision, assessment, ...visible } = app;
  const view = { ...visible, interview: interviewFor(app) };
  if (user.role === 'executive') Object.assign(view, { note, decision, assessment });
  if (user.role === 'interviewer') view.assessment = assessment;
  return view;
}
function applicationResult(user, app) {
  return result({ application: viewApplication(user, app), confirmed: confirmed(), interviewsComplete });
}
function refreshRows() {
  if (schedule && !confirmed()) schedule.rows = scheduleRows(schedule, applications, setup);
}

async function createApplication(req, user) {
  const data = await payload(req, true);
  const position = published.positions.find((item) => item.id === data.positionId);
  if (!position) missing();
  const existing = applications.find((app) => app.ownerId === user.id && app.positionId === position.id);
  if (existing) fail(409, 'duplicate', 'You already applied for this position.', {}, { id: existing.id });
  if (!accepting()) fail(409, 'closed', 'Applications are closed.');
  const fields = {};
  for (const [key, limit] of [['studentId', 40], ['name', 120]]) {
    if (!textValid(data[key], limit)) fields[key] = 'Enter text up to ' + limit + ' characters.';
  }
  if (!emailValid(data.email)) fields.email = 'Enter a valid email.';
  if (!textValid(data.statement, 50000) || data.statement.trim().split(/\s+/).length > 300) {
    fields.statement = 'Enter a statement of at most 300 words.';
  }
  let slots;
  try { slots = JSON.parse(data.slots); } catch { slots = null; }
  if (!uniqueList(slots, 96, (time) => setup.slots.includes(time)) || !slots.length) {
    fields.slots = 'Choose at least one club slot.';
  }
  let buffer;
  if (typeof data.cv?.arrayBuffer === 'function' && data.cv.size <= maxFile && /\.pdf$/i.test(data.cv.name)) {
    buffer = Buffer.from(await data.cv.arrayBuffer());
  }
  if (buffer?.subarray(0, 5).toString() !== '%PDF-') fields.cv = 'Choose a PDF no larger than 5 MB.';
  validate(fields);
  if (applications.some((app) => app.ownerId === user.id && app.positionId === position.id)) {
    const duplicate = applications.find((app) => app.ownerId === user.id && app.positionId === position.id);
    fail(409, 'duplicate', 'You already applied for this position.', {}, { id: duplicate.id });
  }
  if (!accepting()) fail(409, 'closed', 'Applications are closed.');
  const id = 'A' + String(applications.length + 1).padStart(2, '0');
  const cvName = data.cv.name;
  applications.push({ id, ownerId: user.id, positionId: position.id, position: position.title,
    studentId: data.studentId, name: data.name, email: data.email, statement: data.statement,
    slots, cvName, submittedAt: now, status: 'submitted', interview: null, result: null,
    note: '', decision: null, assessment: null });
  uploads.set(id, buffer);
  return result({ id }, 201);
}

async function campaignRoutes(req, method, path) {
  requireRole(req, 'executive');
  if (method === 'GET' && path === '/api/campaign/draft') return draftResult();
  if (method === 'POST' && path === '/api/campaign/close') {
    locked();
    if (!accepting()) fail(409, 'closed', 'Applications are already closed.');
    closed = true;
    published = { ...published, closesAt: now };
    draft = { ...draft, closesAt: now };
    return draftResult();
  }
  const publish = method === 'POST' && path === '/api/campaign/publish';
  if (!publish && !(method === 'PUT' && path === '/api/campaign/draft')) missing();
  const body = await payload(req);
  locked();
  if (publish && closed) fail(409, 'closed', 'Applications are closed.');
  validate(campaignErrors(body, publish, now));
  if (publish && applications.some((app) => !body.positions.some((position) => position.id === app.positionId))) {
    validate({ positions: 'Keep positions that already have applications.' });
  }
  const { name, club, description, opensAt, closesAt, instructions, departments, positions } = body;
  draft = { id: campaign.id, name, club, description, opensAt, closesAt, instructions, departments, positions };
  if (publish) {
    published = structuredClone(draft);
    for (const app of applications) app.position = published.positions.find((p) => p.id === app.positionId).title;
    refreshRows();
  }
  return draftResult();
}

async function setupRoutes(req, method) {
  const user = requireRole(req, 'executive', ...(method === 'GET' ? ['applicant'] : []));
  if (method === 'GET') {
    const value = user.role === 'applicant' ? { ...setup, interviewers: [], rooms: [] } : setup;
    return result({ setup: value, confirmed: confirmed() });
  }
  if (method !== 'PUT') missing();
  const body = await payload(req);
  locked();
  validate(setupErrors(body, setup, published.positions));
  if (body.duration !== setup.duration) {
    schedule = null;
  }
  setup = { duration: body.duration, slots: [...body.slots].sort(),
    interviewers: setup.interviewers.map((person) => {
      const { positionIds, slots } = body.interviewers.find((entry) => entry.id === person.id);
      return { ...person, positionIds, slots };
    }),
    rooms: setup.rooms.map((room) => ({ ...room, selected: body.roomIds.includes(room.id) })) };
  refreshRows();
  return result({ setup, confirmed: confirmed() });
}

async function applicationRoutes(req, method, path) {
  const user = requireRole(req, 'executive', 'applicant', 'interviewer');
  if (path === '/api/applications') {
    if (method === 'GET') return result({
      applications: applications.filter((app) => canRead(user, app)).map((app) => viewApplication(user, app)),
      confirmed: confirmed(), interviewsComplete,
    });
    if (method === 'POST' && user.role === 'applicant') return createApplication(req, user);
    fail(403, 'forbidden', 'This account cannot submit applications.');
  }
  const match = /^\/api\/applications\/([^/]+)(?:\/(cv|review|assessment|decision|result))?$/.exec(path);
  if (!match) missing();
  const [, id, action] = match;
  const app = applications.find((candidate) => candidate.id === id);
  if (!app) missing();
  assertReadable(user, app);
  if (method === 'GET' && !action) return applicationResult(user, app);
  if (method === 'GET' && action === 'cv') {
    const name = encodeURIComponent(app.cvName);
    return { status: 200, body: uploads.get(id) ?? sample, headers: {
      'Content-Type': 'application/pdf', 'Content-Disposition': "inline; filename*=UTF-8''" + name,
    } };
  }
  if (action === 'assessment' && method === 'POST') {
    requireRole(req, 'interviewer');
    const { rating, feedback } = await payload(req);
    if (!interviewsComplete || app.assessment) fail(409, 'assessment_unavailable', 'The assessment is unavailable or already submitted.');
    const fields = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fields.rating = 'Choose a rating from 1 to 5.';
    if (!textValid(feedback, 2000)) fields.feedback = 'Enter feedback of up to 2000 characters.';
    validate(fields);
    app.assessment = { rating, feedback };
    return result({ assessment: app.assessment }, 201);
  }
  requireRole(req, 'executive');
  if (action === 'review' && method === 'PATCH') {
    const { status, note } = await payload(req);
    locked();
    const fields = {};
    if (status !== undefined && !['shortlisted', 'rejected'].includes(status)) fields.status = 'Choose a screening status.';
    if (!textValid(note, 2000, false)) fields.note = 'Use at most 2000 characters.';
    validate(fields);
    Object.assign(app, { status: status ?? app.status, note });
    refreshRows();
    return applicationResult(user, app);
  }
  if (action === 'decision' && method === 'PUT') {
    const { decision } = await payload(req);
    if (!app.assessment || app.result) fail(409, 'decision_unavailable', 'An assessment is required and publication is final.');
    validate(['Pass', 'Fail'].includes(decision) ? {} : { decision: 'Choose Pass or Fail.' });
    app.decision = decision;
    return result({ decision });
  }
  if (action === 'result' && method === 'POST') {
    if (!app.decision || app.result) fail(409, 'result_unavailable', 'Save an unpublished decision first.');
    app.result = app.decision;
    return result({ result: app.result });
  }
  missing();
}

function rowErrors(rows) {
  const expected = schedule.rows.map((row) => row.applicationId).sort();
  const sent = Array.isArray(rows) ? rows.map((row) => row?.applicationId).sort() : [];
  if (JSON.stringify(sent) !== JSON.stringify(expected)) return { rows: 'Send each application of the draft once.' };
  const fields = {};
  for (const { start, interviewerId, roomId } of rows) {
    if (start === null && interviewerId === null && roomId === null) continue;
    if (!isTime(start)) fields.start = 'Choose a valid start time.';
    if (!setup.interviewers.some((person) => person.id === interviewerId)) fields.interviewerId = 'Select an interviewer.';
    if (!setup.rooms.some((room) => room.id === roomId)) fields.roomId = 'Select a room.';
  }
  return fields;
}

async function scheduleRoutes(req, method, path) {
  requireRole(req, 'executive');
  if (path === '/api/schedule' && method === 'GET') return scheduleResult();
  if (path === '/api/schedule/complete' && method === 'POST') {
    if (!confirmed() || interviewsComplete) fail(409, 'completion_unavailable', 'Confirm the schedule before marking interviews complete.');
    interviewsComplete = true;
    now = schedule.date + 'T' + schedule.end;
    return result({ completed: true });
  }
  if (path === '/api/schedule/generate' && method === 'POST') {
    const { date, start, end, duration } = await payload(req);
    locked();
    const fields = {};
    if (!isDate(date) || date <= published.closesAt.slice(0, 10)) fields.date = 'Choose a date after applications close.';
    if (!isTime(start)) fields.start = 'Enter a valid start time.';
    if (!isTime(end) || (isTime(start) && end <= start)) fields.end = 'End must follow start.';
    if (!durations.includes(duration)) fields.duration = 'Choose 15, 20 or 30 minutes.';
    validate(fields);
    if (!applications.some((app) => app.status === 'shortlisted')) fail(409, 'no_shortlist', 'Shortlist an application first.');
    setup = { ...setup, duration };
    schedule = { date, start, end, duration, status: 'draft', rows: [] };
    schedule.rows = generateRows(schedule, applications, setup);
    return scheduleResult();
  }
  if (method === 'POST' && ['/api/schedule/check', '/api/schedule/save'].includes(path)) {
    const { rows } = await payload(req);
    locked();
    if (!schedule) missing();
    refreshRows();
    const fields = rowErrors(rows);
    validate(fields);
    const edited = { ...schedule, rows: rows.map(({ applicationId, start, interviewerId, roomId }) =>
      ({ applicationId, start, interviewerId, roomId })) };
    edited.rows = scheduleRows(edited, applications, setup);
    if (path.endsWith('/save')) schedule = edited;
    return scheduleResult(edited);
  }
  if (method === 'POST' && path === '/api/schedule/confirm') {
    locked();
    if (!schedule) missing();
    refreshRows();
    const ids = [
      ...schedule.rows.filter((row) => row.status !== 'Proposed').map((row) => row.applicationId),
      ...applications.filter((app) => app.status === 'submitted').map((app) => app.id),
    ];
    if (accepting() || now < published.closesAt || schedule.date <= published.closesAt.slice(0, 10) || !schedule.rows.length || ids.length) {
      const message = accepting() || now < published.closesAt ? 'Close applications before confirming.' :
        'Resolve the schedule before confirming.';
      fail(409, 'blocked', message, {}, { applicationIds: ids });
    }
    schedule.status = 'confirmed';
    return scheduleResult();
  }
  missing();
}

async function route(req, path) {
  const method = req.method;
  if (path === '/api/auth/login' && method === 'POST') {
    const { email, password } = await payload(req);
    const fields = {};
    if (!emailValid(email)) fields.email = 'Enter a valid email.';
    if (!textValid(password, 128)) fields.password = 'Enter a password.';
    validate(fields);
    const user = users.find((entry) => entry.email === email.toLowerCase() && entry.password === password);
    if (!user) fail(401, 'invalid_credentials', 'The email or password is incorrect.');
    const { id, name, role } = user;
    return result({ token: 'demo-' + id, user: { id, name, role } });
  }
  if (mode === 'error') fail(500, 'mock_error', 'ClubFlow is temporarily unavailable.');
  if (path === '/api/campaign' && method === 'GET') return result({ campaign: published, accepting: accepting() });
  if (path.startsWith('/api/campaign/')) return campaignRoutes(req, method, path);
  if (path === '/api/setup') return setupRoutes(req, method);
  if (path === '/api/applications' || path.startsWith('/api/applications/')) return applicationRoutes(req, method, path);
  if (path.startsWith('/api/schedule')) return scheduleRoutes(req, method, path);
  if (path === '/api/notifications' && method === 'GET') {
    const user = requireRole(req, 'applicant');
    return result({ notifications: applications.filter((app) => app.ownerId === user.id && app.result).map((app) => ({
      id: 'N-' + app.id, applicationId: app.id, result: app.result, message: app.position + ': ' + app.result,
    })) });
  }
  missing();
}

function emptyLists(value) {
  if (Array.isArray(value)) return [];
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, emptyLists(item)]));
}

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  let reply;
  try {
    await delay(mode === 'slow' ? 2000 : 150);
    reply = await route(req, path);
  } catch (error) {
    if (error instanceof ApiError) reply = result(error.body, error.status);
    else {
      console.error(error.message);
      reply = result({ error: { code: 'server_error', message: 'Unexpected server error.', fields: {}, details: {} } }, 500);
    }
  }
  console.log(req.method, path, reply.status);
  if (reply.headers) {
    res.writeHead(reply.status, reply.headers);
    res.end(reply.body);
    return;
  }
  const body = mode === 'empty' ? emptyLists(reply.body) : reply.body;
  res.writeHead(reply.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}).listen(port, () => console.log('ClubFlow mock listening on', port, '(' + mode + ')'));
