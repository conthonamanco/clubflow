// Applications and CVs (docs/api/04-applications.md).
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { requireRole } from '../middleware/auth.js';
import { checkText } from '../middleware/text.js';
import { ApiError, fail, jsonBody, missing, validate } from '../middleware/errors.js';
import { pool, transaction } from '../db/pool.js';
import { loadState } from '../db/campaign.js';
import * as store from '../db/applications.js';
import { applicationView, readProblem } from '../services/applicationView.js';
import { emailValid, textValid, uniqueList } from '../services/validation.js';

export const applicationsRouter = Router();
// An id that cannot name an application (A01, A10, …) is a 404 before any query reads it.
applicationsRouter.param('id', (req, res, next, id) => {
  if (!/^A\d{2,9}$/.test(id)) missing();
  next();
});

export const maxCvBytes = 5 * 1024 * 1024;
const cvMessage = 'Choose a PDF no larger than 5 MB.';
// The CV stays in memory until every check has passed; multer stops reading at 5 MiB + 1 byte.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxCvBytes, files: 1, fields: 20, fieldSize: 100 * 1024, parts: 30 },
});

// A form the parser cannot read (cut short, no boundary, a broken part header) is a 400, not a server error.
// multer's own limit errors go on to the error handler, which reports the field.
function readForm(req, res, next) {
  upload.single('cv')(req, res, (error) => {
    if (error && !(error instanceof multer.MulterError)) return next(new ApiError(400, 'bad_body', 'The request body cannot be read.'));
    if (error) return next(error);
    try {
      checkText({ ...req.body, ...(req.file ? { cv: req.file.originalname } : {}) });
    } catch (refused) {
      return next(refused);
    }
    next();
  });
}

export async function loadReadable(user, id) {
  const state = await loadState();
  const row = await store.getApplication(pool, id);
  if (!row) missing();
  const problem = readProblem(user, row, state.confirmed);
  if (problem === 'not_confirmed') fail(403, 'not_confirmed', 'Interviews open to interviewers once the schedule is confirmed.');
  if (problem) fail(403, 'forbidden', 'You do not have access to this application.');
  return { state, row };
}

export const applicationAnswer = (user, row, state) => ({
  application: applicationView(user, row), confirmed: state.confirmed, interviewsComplete: state.interviewsComplete,
});

applicationsRouter.get('/', async (req, res) => {
  const { user } = req;
  const state = await loadState();
  const rows = await store.listApplications(pool, {
    ownerId: user.role === 'applicant' ? user.id : null,
    interviewerId: user.role === 'interviewer' ? user.id : null,
  });
  res.json({
    applications: rows.map((row) => applicationView(user, row)),
    confirmed: state.confirmed, interviewsComplete: state.interviewsComplete,
  });
});

// The display name of an uploaded file: its last path part only, ending in .pdf. It is never used as a path.
function displayName(name) {
  const last = String(name).split(/[\\/]/).pop().slice(-196) || 'cv';
  return /\.pdf$/i.test(last) ? last : last + '.pdf';
}

function fieldErrors(data, file, clubSlots) {
  const fields = {};
  for (const [key, limit] of [['studentId', 40], ['name', 120]]) {
    if (!textValid(data[key], limit)) fields[key] = 'Enter text up to ' + limit + ' characters.';
  }
  if (!emailValid(data.email)) fields.email = 'Enter a valid email.';
  if (!textValid(data.statement, 50000) || data.statement.trim().split(/\s+/).length > 300) {
    fields.statement = 'Enter a statement of at most 300 words.';
  }
  let slots = null;
  try { slots = typeof data.slots === 'string' ? JSON.parse(data.slots) : null; } catch { slots = null; }
  if (!uniqueList(slots, 96, (time) => clubSlots.includes(time)) || !slots.length) fields.slots = 'Choose at least one club slot.';
  // Only the content and the size decide: the name and the declared type are not trusted.
  const isPdf = file && file.size <= maxCvBytes &&
    file.buffer.subarray(0, 5).toString('latin1') === '%PDF-';
  if (!isPdf) fields.cv = cvMessage;
  return { fields, slots };
}

applicationsRouter.post('/', requireRole('applicant'), readForm, async (req, res) => {
  const user = req.user;
  const data = req.body && typeof req.body === 'object' ? req.body : {};
  const fileName = randomUUID() + '.pdf';
  const target = path.join(config.uploadDir, fileName);
  let written = false;
  try {
    const id = await transaction(async (db) => {
      const state = await loadState(db, { lock: true });
      if (typeof data.positionId !== 'string' || !(await store.positionExists(db, data.positionId))) missing();
      const existing = await store.findOwnApplication(db, user.id, data.positionId);
      if (existing) fail(409, 'duplicate', 'You already applied for this position.', {}, { id: existing });
      if (!state.accepting) fail(409, 'closed', 'Applications are closed.');
      const { fields, slots } = fieldErrors(data, req.file, state.row.slots);
      validate(fields);
      const newId = await store.nextApplicationId(db);
      await store.insertApplication(db, {
        id: newId, positionId: data.positionId, ownerId: user.id, studentId: data.studentId, name: data.name,
        email: data.email, statement: data.statement, slots, cvName: displayName(req.file.originalname),
        cvFile: fileName, submittedAt: state.now,
      });
      await mkdir(config.uploadDir, { recursive: true });
      await writeFile(target, req.file.buffer, { flag: 'wx' });
      written = true;
      return newId;
    });
    res.status(201).json({ id });
  } catch (error) {
    if (written) await rm(target, { force: true });
    if (error.code === '23505') {
      const existing = await store.findOwnApplication(pool, user.id, data.positionId);
      fail(409, 'duplicate', 'You already applied for this position.', {}, { id: existing });
    }
    throw error;
  }
});

applicationsRouter.get('/:id', async (req, res) => {
  const { state, row } = await loadReadable(req.user, req.params.id);
  res.json(applicationAnswer(req.user, row, state));
});

applicationsRouter.get('/:id/cv', async (req, res) => {
  const { row } = await loadReadable(req.user, req.params.id);
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': "inline; filename*=UTF-8''" + encodeURIComponent(row.cv_name),
  });
  // The stored name was made by the server (seed-Axx.pdf or a UUID); `root` keeps it inside UPLOAD_DIR.
  await new Promise((resolve, reject) => {
    res.sendFile(row.cv_file, { root: config.uploadDir, headers: { 'Content-Type': 'application/pdf' } }, (error) => {
      if (!error) resolve();
      else if (error.code === 'ENOENT' || error.status === 404) reject(new Error('CV file missing for ' + row.id));
      else reject(error);
    });
  });
});

// Saves the note, and the screening status when one is given, of this application only.
applicationsRouter.patch('/:id/review', requireRole('executive'), async (req, res) => {
  const { status, note } = jsonBody(req);
  const answer = await transaction(async (db) => {
    const state = await loadState(db, { lock: true });
    if (!(await store.getApplication(db, req.params.id))) missing();
    if (state.confirmed) fail(409, 'locked', 'The schedule is confirmed.');
    const fields = {};
    if (status !== undefined && !['shortlisted', 'rejected'].includes(status)) fields.status = 'Choose a screening status.';
    if (!textValid(note, 2000, false)) fields.note = 'Use at most 2000 characters.';
    validate(fields);
    await store.reviewApplication(db, req.params.id, status ?? null, note);
    return applicationAnswer(req.user, await store.getApplication(db, req.params.id), state);
  });
  res.json(answer);
});

// Within one transaction that holds the campaign row: the state and the application, or 404.
async function lockedApplication(db, id) {
  const state = await loadState(db, { lock: true });
  const row = await store.getApplication(db, id);
  if (!row) missing();
  return { state, row };
}

applicationsRouter.post('/:id/assessment', requireRole('interviewer'), async (req, res) => {
  const { rating, feedback } = jsonBody(req);
  const assessment = await transaction(async (db) => {
    const { state, row } = await lockedApplication(db, req.params.id);
    const problem = readProblem(req.user, row, state.confirmed);
    if (problem === 'not_confirmed') fail(403, 'not_confirmed', 'Interviews open to interviewers once the schedule is confirmed.');
    if (problem) fail(403, 'forbidden', 'You do not have access to this application.');
    if (!state.interviewsComplete || row.rating !== null) {
      fail(409, 'assessment_unavailable', 'The assessment is unavailable or already submitted.');
    }
    const fields = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fields.rating = 'Choose a rating from 1 to 5.';
    if (!textValid(feedback, 2000)) fields.feedback = 'Enter feedback of up to 2000 characters.';
    validate(fields);
    await store.insertAssessment(db, row.id, req.user.id, rating, feedback);
    return { rating, feedback };
  });
  res.status(201).json({ assessment });
});

applicationsRouter.put('/:id/decision', requireRole('executive'), async (req, res) => {
  const { decision } = jsonBody(req);
  await transaction(async (db) => {
    const { row } = await lockedApplication(db, req.params.id);
    if (row.rating === null || row.result) fail(409, 'decision_unavailable', 'An assessment is required and publication is final.');
    validate(['Pass', 'Fail'].includes(decision) ? {} : { decision: 'Choose Pass or Fail.' });
    await store.saveDecision(db, row.id, decision);
  });
  res.json({ decision });
});

applicationsRouter.post('/:id/result', requireRole('executive'), async (req, res) => {
  const result = await transaction(async (db) => {
    const { row } = await lockedApplication(db, req.params.id);
    if (!row.decision || row.result) fail(409, 'result_unavailable', 'Save an unpublished decision first.');
    await store.publishResult(db, row);
    return row.decision;
  });
  res.json({ result });
});
