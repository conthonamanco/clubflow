import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateRows, scheduleRows } from '../../mock/scheduling.mjs';
import { campaignErrors } from '../../mock/validation.mjs';

const seed = JSON.parse(readFileSync(new URL('../../mock/data/seed.json', import.meta.url)));
const draft = () => ({ date: '2026-11-24', start: '09:00', end: '10:20', duration: 20, status: 'draft', rows: [] });
const shortlisted = () => seed.applications.slice(0, 2).map((app) => ({ ...app, status: 'shortlisted' }));

test('Generate using the first compatible start, interviewer and room', () => {
  const rows = generateRows(draft(), shortlisted(), seed.setup);
  assert.deepEqual(rows.map(({ start, status }) => [start, status]), [['09:00', 'Proposed'], ['09:20', 'Proposed']]);
});

test('Both rows report a student overlap even with different rooms and interviewers', () => {
  const schedule = draft();
  const apps = shortlisted();
  schedule.rows = generateRows(schedule, apps, seed.setup);
  schedule.rows[1] = { ...schedule.rows[1], start: '09:00', roomId: 'r2' };
  assert.deepEqual(scheduleRows(schedule, apps, seed.setup).map(({ status, conflicts }) => [status, conflicts]), [
    ['Conflict', ['A02']], ['Conflict', ['A01']],
  ]);
});

test('Room and interviewer collisions also mark both rows', () => {
  const apps = shortlisted();
  apps[1].ownerId = 'other';
  for (const sharedResource of ['roomId', 'interviewerId']) {
    const setup = structuredClone(seed.setup);
    setup.interviewers[0].positionIds.push('comms');
    const schedule = draft();
    const [first, second] = generateRows(schedule, shortlisted(), setup);
    schedule.rows = [first, { ...second, start: first.start, interviewerId: 'u-comms', roomId: 'r2',
      [sharedResource]: first[sharedResource] }];
    assert.deepEqual(scheduleRows(schedule, apps, setup).map((row) => row.status), ['Conflict', 'Conflict']);
  }
});

test('An unavailable position remains Unassigned and includes a reason', () => {
  const setup = structuredClone(seed.setup);
  setup.interviewers[1].positionIds = [];
  const [, row] = generateRows(draft(), shortlisted(), setup);
  assert.equal(row.status, 'Unassigned');
  assert.match(row.reason, /No interviewer/);
});

test('Validation reports missing fields, an inverted window and nested quotas', () => {
  const campaign = structuredClone(seed.campaign);
  campaign.name = '';
  campaign.closesAt = '2026-11-14T17:00';
  campaign.positions[1].quota = 0;
  assert.deepEqual(campaignErrors(campaign, true), {
    name: 'Required.', closesAt: 'Closing must be after opening.',
    'positions.1.quota': 'Enter a whole number from 1 to 1000.',
  });
});

test('A window that is already over is refused when publishing, not when drafting', () => {
  const past = { ...seed.campaign, opensAt: '2026-11-02T09:00', closesAt: '2026-11-09T17:00' };
  assert.match(campaignErrors(past, true, seed.now).closesAt, /later than the current time/);
  assert.deepEqual(campaignErrors(past, false, seed.now), {});
});

test('An applicant free at one taken time is Unassigned, and adjacent times do not conflict', () => {
  const apps = seed.applications.filter(({ id }) => ['A01', 'A02', 'A05'].includes(id))
    .map((app) => ({ ...app, status: 'shortlisted' }));
  const schedule = draft();
  schedule.rows = generateRows(schedule, apps, seed.setup);
  assert.deepEqual(schedule.rows.map(({ applicationId, start, status }) => [applicationId, start, status]), [
    ['A01', '09:00', 'Proposed'], ['A02', '09:20', 'Proposed'], ['A05', null, 'Unassigned'],
  ]);
  schedule.rows[0] = { ...schedule.rows[0], start: '09:40' };
  schedule.rows[2] = { ...schedule.rows[2], start: '09:00', interviewerId: 'u-content', roomId: 'r1' };
  assert.deepEqual(scheduleRows(schedule, apps, seed.setup).map(({ status }) => status), ['Proposed', 'Proposed', 'Proposed']);
});
