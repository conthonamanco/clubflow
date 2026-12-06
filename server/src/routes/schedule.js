// The interview schedule (docs/api/05-schedule.md): generate, check, save and confirm.
import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { fail, jsonBody, missing, validate } from '../middleware/errors.js';
import { pool, transaction } from '../db/pool.js';
import { loadSetup, loadState } from '../db/campaign.js';
import * as store from '../db/schedule.js';
import { durations } from '../services/validation.js';
import { generateRows, isDate, isTime, scheduleRows } from '../services/scheduling.js';

export const scheduleRouter = Router();
scheduleRouter.use(requireRole('executive'));

const locked = (state) => { if (state.confirmed) fail(409, 'locked', 'The schedule is confirmed.'); };

const rowView = (row) => ({
  applicationId: row.applicationId, name: row.name, position: row.position, start: row.start ?? null,
  interviewerId: row.interviewerId ?? null, roomId: row.roomId ?? null, status: row.status, reason: row.reason,
  conflicts: row.conflicts,
});

// Everything the rules need, read in one place: the state, the setup, the saved draft and the applications.
async function context(db, options) {
  const state = await loadState(db, options);
  const setup = await loadSetup(db, state);
  const schedule = await store.loadSchedule(db);
  const applications = await store.schedulingApplications(db);
  return { state, setup, schedule, applications };
}

const scheduleView = (schedule, rows) => ({
  date: schedule.date, start: schedule.start, end: schedule.end, duration: schedule.duration, status: schedule.status,
  rows: rows.map(rowView),
});

function answer({ setup, schedule, applications }, shown = schedule) {
  if (!shown) return { schedule: null, setup };
  return { schedule: scheduleView(shown, scheduleRows(shown, applications, setup)), setup };
}

scheduleRouter.get('/', async (req, res) => {
  res.json(answer(await context(pool)));
});

scheduleRouter.post('/generate', async (req, res) => {
  const { date, start, end, duration } = jsonBody(req);
  const result = await transaction(async (db) => {
    const ctx = await context(db, { lock: true });
    locked(ctx.state);
    const fields = {};
    if (!isDate(date) || date <= ctx.state.row.closes_at.slice(0, 10)) fields.date = 'Choose a date after applications close.';
    if (!isTime(start)) fields.start = 'Enter a valid start time.';
    if (!isTime(end) || (isTime(start) && end <= start)) fields.end = 'End must follow start.';
    if (!durations.includes(duration)) fields.duration = 'Choose 15, 20 or 30 minutes.';
    validate(fields);
    if (!ctx.applications.some((app) => app.status === 'shortlisted')) fail(409, 'no_shortlist', 'Shortlist an application first.');
    await store.setDuration(db, duration);
    const setup = { ...ctx.setup, duration };
    const schedule = { date, start, end, duration, status: 'draft', rows: [] };
    const rows = generateRows(schedule, ctx.applications, setup);
    await store.saveSchedule(db, { ...schedule, rows });
    return { schedule: scheduleView(schedule, rows), setup };
  });
  res.json(result);
});

function rowErrors(rows, draftRows, setup) {
  const expected = draftRows.map((row) => row.applicationId).sort();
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

// check answers the edited rows and stores nothing; save stores them as the draft.
async function editRows(req, store_) {
  const { rows } = jsonBody(req);
  return transaction(async (db) => {
    const ctx = await context(db, { lock: true });
    locked(ctx.state);
    if (!ctx.schedule) missing();
    const draftRows = scheduleRows(ctx.schedule, ctx.applications, ctx.setup);
    validate(rowErrors(rows, draftRows, ctx.setup));
    const edited = {
      ...ctx.schedule,
      rows: rows.map(({ applicationId, start, interviewerId, roomId }) => ({ applicationId, start, interviewerId, roomId })),
    };
    if (store_) await store.saveRows(db, edited.rows);
    return answer(ctx, edited);
  });
}

scheduleRouter.post('/check', async (req, res) => { res.json(await editRows(req, false)); });
scheduleRouter.post('/save', async (req, res) => { res.json(await editRows(req, true)); });

scheduleRouter.post('/confirm', async (req, res) => {
  const result = await transaction(async (db) => {
    const ctx = await context(db, { lock: true });
    const { state, schedule } = ctx;
    locked(state);
    if (!schedule) missing();
    const rows = scheduleRows(schedule, ctx.applications, ctx.setup);
    const ids = [
      ...rows.filter((row) => row.status !== 'Proposed').map((row) => row.applicationId),
      ...ctx.applications.filter((app) => app.status === 'submitted').map((app) => app.id),
    ];
    const stillOpen = state.accepting || state.now < state.row.closes_at;
    if (stillOpen || schedule.date <= state.row.closes_at.slice(0, 10) || !rows.length || ids.length) {
      fail(409, 'blocked', stillOpen ? 'Close applications before confirming.' : 'Resolve the schedule before confirming.', {},
        { applicationIds: ids });
    }
    await store.setScheduleStatus(db, 'confirmed');
    return answer({ ...ctx, schedule: { ...schedule, status: 'confirmed' } });
  });
  res.json(result);
});

scheduleRouter.post('/complete', async (req, res) => {
  await transaction(async (db) => {
    const state = await loadState(db, { lock: true });
    const schedule = await store.loadSchedule(db);
    if (!state.confirmed || state.interviewsComplete) {
      fail(409, 'completion_unavailable', 'Confirm the schedule before marking interviews complete.');
    }
    await store.completeInterviews(db, schedule.date + 'T' + schedule.end);
  });
  res.json({ completed: true });
});
