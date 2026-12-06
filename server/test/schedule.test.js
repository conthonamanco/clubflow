import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { applicationForm, pdfBytes, startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const exec = (method, path, body) => api.call(method, path, { as: 'exec', body });
const review = (id, body) => exec('PATCH', '/api/applications/' + id + '/review', body);
const row = (applicationId, start, interviewerId, roomId) => ({ applicationId, start, interviewerId, roomId });
const day = { date: '2026-11-24', start: '09:00', end: '10:20', duration: 20 };
const brief = (rows) => rows.map(({ applicationId, start, interviewerId, roomId, status, reason, conflicts }) =>
  [applicationId, start, interviewerId, roomId, status, reason, conflicts]);
const statusOf = async (id) => (await exec('GET', '/api/applications/' + id)).json.application;

test('R5 with no shortlist, no draft exists: generate gets 409 no_shortlist, and check, save and confirm get 404', async () => {
  const empty = await exec('GET', '/api/schedule');
  assert.equal(empty.status, 200);
  assert.equal(empty.json.schedule, null);
  const bad = await exec('POST', '/api/schedule/generate', { date: '2026-11-20', start: '10:00', end: '09:00', duration: 25 });
  assert.equal(bad.status, 400);
  assert.deepEqual(bad.json.error.fields, {
    date: 'Choose a date after applications close.', end: 'End must follow start.', duration: 'Choose 15, 20 or 30 minutes.',
  });
  const none = await exec('POST', '/api/schedule/generate', day);
  assert.equal(none.status, 409);
  assert.equal(none.json.error.code, 'no_shortlist');
  for (const path of ['/api/schedule/check', '/api/schedule/save', '/api/schedule/confirm']) {
    const answer = await exec('POST', path, { rows: [] });
    assert.equal(answer.status, 404, path);
  }
  assert.equal((await exec('GET', '/api/schedule')).json.schedule, null);
});

test('R4 a review changes only the application in the path, even when the body names another', async () => {
  const before = { A02: await statusOf('A02'), A09: await statusOf('A09') };
  const answer = await review('A01', { status: 'shortlisted', note: 'Clear sample.', id: 'A02', applicationId: 'A02', applicationIds: ['A02', 'A09'] });
  assert.equal(answer.status, 200);
  assert.equal(answer.json.application.id, 'A01');
  assert.equal(answer.json.application.status, 'shortlisted');
  assert.equal(answer.json.application.note, 'Clear sample.');
  assert.deepEqual(await statusOf('A02'), before.A02);
  assert.deepEqual(await statusOf('A09'), before.A09);
  const noteOnly = await review('A01', { note: 'Clear sample, again.' });
  assert.equal(noteOnly.json.application.status, 'shortlisted');
  const studentA = await api.call('GET', '/api/applications/A01', { as: 'studentA' });
  assert.equal(studentA.json.application.status, 'shortlisted');
  assert.doesNotMatch(studentA.text, /Clear sample/);
});

test('R4 a review with a wrong status, a long note or an unknown id is refused and changes nothing', async () => {
  const maybe = await review('A02', { status: 'maybe', note: '' });
  assert.equal(maybe.status, 400);
  assert.deepEqual(maybe.json.error.fields, { status: 'Choose a screening status.' });
  const long = await review('A02', { status: 'shortlisted', note: 'x'.repeat(2001) });
  assert.equal(long.status, 400);
  assert.ok(long.json.error.fields.note);
  const noNote = await review('A02', { status: 'shortlisted' });
  assert.equal(noNote.status, 400);
  assert.equal((await review('A99', { status: 'shortlisted', note: '' })).status, 404);
  assert.equal((await statusOf('A02')).status, 'submitted');
  assert.equal((await review('A02', { status: 'shortlisted', note: '' })).status, 200);
  assert.equal((await review('A09', { status: 'shortlisted', note: '' })).status, 200);
  assert.equal((await statusOf('A01')).note, 'Clear sample, again.');
});

test('R5 generate gives each shortlisted application the first free combination that keeps every rule', async () => {
  const bad = await exec('POST', '/api/schedule/generate', { ...day, start: '9:00', date: '2026-11-31' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.json.error.fields).sort(), ['date', 'start']);
  const answer = await exec('POST', '/api/schedule/generate', day);
  assert.equal(answer.status, 200);
  const { rows, ...meta } = answer.json.schedule;
  assert.deepEqual(meta, { ...day, status: 'draft' });
  assert.deepEqual(brief(rows), [
    ['A01', '09:00', 'u-content', 'r1', 'Proposed', '', []],
    ['A02', '09:20', 'u-comms', 'r1', 'Proposed', '', []],
    ['A09', '09:40', 'u-comms', 'r1', 'Proposed', '', []],
  ]);
  assert.deepEqual(Object.keys(rows[0]), ['applicationId', 'name', 'position', 'start', 'interviewerId', 'roomId', 'status', 'reason', 'conflicts']);
  assert.equal(rows[1].position, 'Communications');
  assert.deepEqual((await exec('GET', '/api/schedule')).json.schedule, answer.json.schedule);
  const thirty = await exec('POST', '/api/schedule/generate', { ...day, duration: 30 });
  assert.equal(thirty.json.setup.duration, 30);
  assert.equal((await exec('POST', '/api/schedule/generate', day)).json.setup.duration, 20);
});

test('R5 check answers the status of edited rows, with a reason for every Unassigned row, and stores nothing', async () => {
  const saved = (await exec('GET', '/api/schedule')).json.schedule;
  const checked = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r1'), row('A02', null, null, null), row('A09', '09:00', 'u-comms', 'r2'),
  ] });
  assert.equal(checked.status, 200);
  assert.deepEqual(brief(checked.json.schedule.rows), [
    ['A01', '09:00', 'u-content', 'r1', 'Proposed', '', []],
    ['A02', null, null, null, 'Unassigned', 'No free combination. Assign a slot manually.', []],
    ['A09', '09:00', 'u-comms', 'r2', 'Unassigned', 'The slot is outside applicant availability or the interview window.', []],
  ]);
  const wrongPerson = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:20', 'u-content', 'r1'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.equal(wrongPerson.json.schedule.rows[1].reason, 'The interviewer is unavailable or does not cover this position.');
  assert.deepEqual((await exec('GET', '/api/schedule')).json.schedule, saved);

  assert.equal((await exec('PUT', '/api/setup', { duration: 20, slots: ['09:00', '09:20', '09:40', '10:00'], roomIds: ['r1'], interviewers: [
    { id: 'u-content', positionIds: ['content'], slots: ['09:00', '09:20', '09:40', '10:00'] },
    { id: 'u-comms', positionIds: ['comms', 'design'], slots: ['09:00', '09:20', '09:40', '10:00'] },
  ] })).status, 200);
  const roomOff = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r2'), row('A02', '09:20', 'u-comms', 'r1'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.equal(roomOff.json.schedule.rows[0].reason, 'Select an available room from interview setup.');
  assert.equal((await exec('PUT', '/api/setup', { duration: 20, slots: ['09:00', '09:20', '09:40', '10:00'], roomIds: ['r1', 'r2'], interviewers: [
    { id: 'u-content', positionIds: ['content'], slots: ['09:00', '09:20', '09:40', '10:00'] },
    { id: 'u-comms', positionIds: ['comms', 'design'], slots: ['09:00', '09:20', '09:40', '10:00'] },
  ] })).status, 200);
  assert.deepEqual((await exec('GET', '/api/schedule')).json.schedule, saved);
});

test('R5 check and save refuse rows that are not exactly the draft, or unknown values, with 400 per field', async () => {
  const fine = [row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:20', 'u-comms', 'r1'), row('A09', '09:40', 'u-comms', 'r1')];
  for (const rows of [fine.slice(1), [...fine, row('A03', '10:00', 'u-content', 'r2')], [fine[0], fine[0], fine[2]], 'A01']) {
    const answer = await exec('POST', '/api/schedule/save', { rows });
    assert.equal(answer.status, 400);
    assert.deepEqual(answer.json.error.fields, { rows: 'Send each application of the draft once.' });
  }
  const unknown = await exec('POST', '/api/schedule/check', { rows: [fine[0], row('A02', '9:20', 'u-nobody', 'r9'), fine[2]] });
  assert.deepEqual(unknown.json.error.fields, { start: 'Choose a valid start time.', interviewerId: 'Select an interviewer.', roomId: 'Select a room.' });
  const half = await exec('POST', '/api/schedule/check', { rows: [fine[0], row('A02', null, 'u-comms', null), fine[2]] });
  assert.equal(half.status, 400);
  assert.equal((await exec('POST', '/api/schedule/save', { rows: fine })).status, 200);
});

test('R6 two interviews of Student A at 09:00 are a Conflict on both rows, naming each other', async () => {
  const answer = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:00', 'u-comms', 'r2'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.deepEqual(brief(answer.json.schedule.rows), [
    ['A01', '09:00', 'u-content', 'r1', 'Conflict', 'Overlaps A02 (same applicant).', ['A02']],
    ['A02', '09:00', 'u-comms', 'r2', 'Conflict', 'Overlaps A01 (same applicant).', ['A01']],
    ['A09', '09:40', 'u-comms', 'r1', 'Proposed', '', []],
  ]);
});

test('R6 one interviewer or one room in two overlapping interviews is a Conflict; interviews that only touch are not', async () => {
  const interviewer = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:40', 'u-comms', 'r2'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.deepEqual(brief(interviewer.json.schedule.rows).map((r) => r.slice(4)), [
    ['Proposed', '', []], ['Conflict', 'Overlaps A09 (same interviewer).', ['A09']], ['Conflict', 'Overlaps A02 (same interviewer).', ['A02']],
  ]);
  const room = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:40', 'u-content', 'r1'), row('A02', '09:00', 'u-comms', 'r2'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.deepEqual(brief(room.json.schedule.rows).map((r) => r.slice(4)), [
    ['Conflict', 'Overlaps A09 (same room).', ['A09']], ['Proposed', '', []], ['Conflict', 'Overlaps A01 (same room).', ['A01']],
  ]);
  const touching = await exec('POST', '/api/schedule/check', { rows: [
    row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:20', 'u-comms', 'r1'), row('A09', '09:40', 'u-comms', 'r1'),
  ] });
  assert.ok(touching.json.schedule.rows.every((r) => r.status === 'Proposed'));
});

test('R7 confirmation is refused while applications are open, an application is unreviewed or a row is in Conflict', async () => {
  const conflict = [row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:00', 'u-comms', 'r2'), row('A09', '09:40', 'u-comms', 'r1')];
  const saved = await exec('POST', '/api/schedule/save', { rows: conflict });
  assert.equal(saved.status, 200);
  assert.equal(saved.json.schedule.rows[0].status, 'Conflict');
  assert.equal((await exec('GET', '/api/schedule')).json.schedule.rows[1].status, 'Conflict');

  const form = applicationForm({ positionId: 'content', studentId: 'DEMO-B', name: 'Student B', email: 'studentb@clubflow.test',
    statement: 'I want to help.', slots: '["09:00"]' }, { bytes: pdfBytes() });
  const late = await api.call('POST', '/api/applications', { as: 'studentB', form });
  assert.equal(late.status, 201);
  const open = await exec('POST', '/api/schedule/confirm');
  assert.equal(open.status, 409);
  assert.deepEqual(open.json.error, { code: 'blocked', message: 'Close applications before confirming.', fields: {},
    details: { applicationIds: ['A01', 'A02', late.json.id] } });

  const closed = await exec('POST', '/api/campaign/close');
  assert.equal(closed.status, 200);
  assert.equal(closed.json.campaign.closesAt, '2026-11-18T09:00');
  assert.equal(closed.json.accepting, false);
  assert.equal((await api.call('GET', '/api/campaign')).json.campaign.closesAt, '2026-11-18T09:00');
  assert.equal((await exec('POST', '/api/campaign/close')).json.error.code, 'closed');
  const after = await api.call('POST', '/api/applications', { as: 'studentB', form: applicationForm({ positionId: 'design' }) });
  assert.equal(after.json.error.code, 'closed');
  const republish = await exec('POST', '/api/campaign/publish', { ...(await exec('GET', '/api/campaign/draft')).json.campaign, closesAt: '2026-11-30T17:00' });
  assert.equal(republish.json.error.code, 'closed');

  const unreviewed = await exec('POST', '/api/schedule/confirm');
  assert.deepEqual(unreviewed.json.error.details, { applicationIds: ['A01', 'A02', late.json.id] });
  assert.equal(unreviewed.json.error.message, 'Resolve the schedule before confirming.');
  assert.equal((await review(late.json.id, { status: 'rejected', note: '' })).status, 200);
  const stillConflict = await exec('POST', '/api/schedule/confirm');
  assert.deepEqual(stillConflict.json.error.details, { applicationIds: ['A01', 'A02'] });
  assert.equal((await exec('GET', '/api/schedule')).json.schedule.status, 'draft');

  const fixed = [conflict[0], row('A02', '09:20', 'u-comms', 'r2'), conflict[2]];
  assert.equal((await exec('POST', '/api/schedule/save', { rows: fixed })).status, 200);
  const confirmed = await exec('POST', '/api/schedule/confirm');
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.json.schedule.status, 'confirmed');
  assert.ok(confirmed.json.schedule.rows.every((r) => r.status === 'Proposed'));
});

test('R7 after confirmation the campaign, the screening, the setup and the schedule answer 409 locked', async () => {
  const draft = (await exec('GET', '/api/campaign/draft')).json;
  assert.equal(draft.confirmed, true);
  const { id, ...campaign } = draft.campaign;
  const setup = (await exec('GET', '/api/setup')).json;
  assert.equal(setup.confirmed, true);
  const rows = [row('A01', '09:00', 'u-content', 'r1'), row('A02', '09:20', 'u-comms', 'r2'), row('A09', '09:40', 'u-comms', 'r1')];
  for (const [method, path, body] of [
    ['POST', '/api/schedule/generate', day], ['POST', '/api/schedule/check', { rows }], ['POST', '/api/schedule/save', { rows }],
    ['POST', '/api/schedule/confirm'], ['PATCH', '/api/applications/A01/review', { status: 'rejected', note: '' }],
    ['PUT', '/api/campaign/draft', campaign], ['POST', '/api/campaign/publish', campaign], ['POST', '/api/campaign/close'],
    ['PUT', '/api/setup', { duration: 20, slots: ['09:00'], roomIds: ['r1'], interviewers: [] }],
  ]) {
    const answer = await exec(method, path, body);
    assert.equal(answer.status, 409, method + ' ' + path);
    assert.deepEqual(answer.json.error, { code: 'locked', message: 'The schedule is confirmed.', fields: {}, details: {} });
  }
  assert.equal((await statusOf('A01')).status, 'shortlisted');
  assert.equal((await exec('GET', '/api/schedule')).json.schedule.status, 'confirmed');
});

test('S4 Student A gets 403 on every Executive endpoint, and sees an own interview without the note', async () => {
  for (const [method, path] of [['GET', '/api/schedule'], ['POST', '/api/schedule/generate'], ['POST', '/api/schedule/check'],
    ['POST', '/api/schedule/save'], ['POST', '/api/schedule/confirm'], ['POST', '/api/campaign/close'],
    ['PATCH', '/api/applications/A01/review'], ['PATCH', '/api/applications/A09/review'], ['GET', '/api/campaign/draft']]) {
    const answer = await api.call(method, path, { as: 'studentA', body: method === 'GET' ? undefined : { status: 'shortlisted', note: 'mine' } });
    assert.equal(answer.status, 403, method + ' ' + path);
  }
  const mine = await api.call('GET', '/api/applications/A01', { as: 'studentA' });
  assert.equal(mine.status, 200);
  assert.deepEqual(mine.json.application.interview, {
    date: '2026-11-24', start: '09:00', end: '09:20', room: 'Room 201', interviewer: 'Mai An', interviewerId: 'u-content',
  });
  assert.equal(mine.json.confirmed, true);
  assert.doesNotMatch(mine.text, /Clear sample|"note"|"decision"|"assessment"/);
  assert.equal((await api.call('GET', '/api/applications/A09', { as: 'studentA' })).status, 403);
  assert.equal((await statusOf('A01')).note, 'Clear sample, again.');
});

test('S4 after confirmation an Interviewer reads only assigned applications, without the note or the decision', async () => {
  const comms = await api.call('GET', '/api/applications', { as: 'int-comms' });
  assert.deepEqual(comms.json.applications.map((app) => app.id), ['A02', 'A09']);
  assert.doesNotMatch(comms.text, /Clear sample|Strong feature-writing|"note"|"decision"/);
  for (const path of ['/api/applications/A01', '/api/applications/A01/cv']) {
    const answer = await api.call('GET', path, { as: 'int-comms' });
    assert.equal(answer.status, 403, path);
    assert.equal(answer.json.error.code, 'forbidden');
    assert.doesNotMatch(answer.text, /Clear sample|Strong feature-writing|%PDF/);
  }
  const assigned = await api.call('GET', '/api/applications/A02', { as: 'int-comms' });
  assert.equal(assigned.status, 200);
  assert.equal(assigned.json.application.assessment, null);
  assert.equal(assigned.json.application.note, undefined);
  assert.equal(assigned.json.application.decision, undefined);
  assert.equal((await api.call('GET', '/api/applications/A02/cv', { as: 'int-comms' })).status, 200);
  const content = await api.call('GET', '/api/applications', { as: 'int-content' });
  assert.deepEqual(content.json.applications.map((app) => app.id), ['A01']);
  assert.doesNotMatch(content.text, /Clear sample|Strong feature-writing/);
  assert.equal((await api.call('GET', '/api/applications/A02', { as: 'int-content' })).status, 403);
});
