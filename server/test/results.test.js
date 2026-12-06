import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const exec = (method, path, body) => api.call(method, path, { as: 'exec', body });
const assess = (as, id, body) => api.call('POST', '/api/applications/' + id + '/assessment', { as, body });
const note = 'Strong feature-writing sample; ask about weekly availability.';
const day = { date: '2026-11-24', start: '09:00', end: '10:20', duration: 20 };

// The state of 06-results.md: A01 and A02 shortlisted, A09 rejected, a generated draft, applications closed.
async function screenAndSchedule() {
  for (const [id, status] of [['A01', 'shortlisted'], ['A02', 'shortlisted'], ['A09', 'rejected']]) {
    assert.equal((await exec('PATCH', '/api/applications/' + id + '/review', { status, note: id === 'A01' ? note : '' })).status, 200);
  }
  assert.equal((await exec('POST', '/api/schedule/generate', day)).status, 200);
  assert.equal((await exec('POST', '/api/campaign/close')).status, 200);
}

test('R8 before confirmation and before completion, nothing can be assessed, decided or published', async () => {
  await screenAndSchedule();
  const early = await assess('int-content', 'A01', { rating: 4, feedback: 'Clear writing ideas.' });
  assert.equal(early.status, 403);
  assert.equal(early.json.error.code, 'not_confirmed');
  const notYet = await exec('POST', '/api/schedule/complete');
  assert.equal(notYet.status, 409);
  assert.equal(notYet.json.error.code, 'completion_unavailable');
  assert.equal((await exec('POST', '/api/schedule/confirm')).status, 200);
  const beforeComplete = await assess('int-content', 'A01', { rating: 4, feedback: 'Clear writing ideas.' });
  assert.equal(beforeComplete.status, 409);
  assert.equal(beforeComplete.json.error.code, 'assessment_unavailable');
  assert.equal((await exec('PUT', '/api/applications/A01/decision', { decision: 'Pass' })).json.error.code, 'decision_unavailable');
  assert.equal((await exec('POST', '/api/applications/A01/result')).json.error.code, 'result_unavailable');
  const done = await exec('POST', '/api/schedule/complete');
  assert.equal(done.status, 200);
  assert.deepEqual(done.json, { completed: true });
  assert.equal((await exec('POST', '/api/schedule/complete')).json.error.code, 'completion_unavailable');
  const list = await exec('GET', '/api/applications');
  assert.equal(list.json.interviewsComplete, true);
  assert.equal((await exec('GET', '/api/campaign/draft')).json.now, '2026-11-24T10:20');
});

test('R8 only the assigned Interviewer assesses, once, with a rating of 1 to 5 and feedback', async () => {
  const empty = await assess('int-content', 'A01', { rating: null, feedback: '' });
  assert.equal(empty.status, 400);
  assert.deepEqual(empty.json.error.fields, { rating: 'Choose a rating from 1 to 5.', feedback: 'Enter feedback of up to 2000 characters.' });
  for (const body of [{ rating: 6, feedback: 'x' }, { rating: 4.5, feedback: 'x' }, { rating: '4', feedback: 'x' }, { rating: 4, feedback: 'x'.repeat(2001) }]) {
    assert.equal((await assess('int-content', 'A01', body)).status, 400, JSON.stringify(body).slice(0, 60));
  }
  const other = await assess('int-comms', 'A01', { rating: 1, feedback: 'Not mine.' });
  assert.equal(other.status, 403);
  assert.deepEqual(other.json.error, { code: 'forbidden', message: 'You do not have access to this application.', fields: {}, details: {} });
  for (const as of ['exec', 'studentA']) {
    assert.equal((await assess(as, 'A01', { rating: 5, feedback: 'Me too.' })).status, 403, as);
  }
  assert.equal((await assess('int-content', 'A99', { rating: 4, feedback: 'x' })).status, 404);
  const ok = await assess('int-content', 'A01', { rating: 4, feedback: 'Clear writing ideas.', interviewerId: 'u-comms' });
  assert.equal(ok.status, 201);
  assert.deepEqual(ok.json, { assessment: { rating: 4, feedback: 'Clear writing ideas.' } });
  const again = await assess('int-content', 'A01', { rating: 2, feedback: 'Changed my mind.' });
  assert.equal(again.status, 409);
  assert.equal(again.json.error.code, 'assessment_unavailable');
  const { rows } = await api.db.query('SELECT interviewer_id, rating FROM assessments');
  assert.deepEqual(rows, [{ interviewer_id: 'u-content', rating: 4 }]);
  const seen = await api.call('GET', '/api/applications/A01', { as: 'int-content' });
  assert.deepEqual(seen.json.application.assessment, { rating: 4, feedback: 'Clear writing ideas.' });
});

test('R8 a decision needs an assessment, is Pass or Fail, stays hidden from the applicant and changes one application', async () => {
  const blank = await exec('PUT', '/api/applications/A01/decision', { decision: '' });
  assert.equal(blank.status, 400);
  assert.deepEqual(blank.json.error.fields, { decision: 'Choose Pass or Fail.' });
  const noAssessment = await exec('PUT', '/api/applications/A02/decision', { decision: 'Fail' });
  assert.equal(noAssessment.status, 409);
  assert.equal(noAssessment.json.error.code, 'decision_unavailable');
  for (const as of ['studentA', 'int-content']) {
    assert.equal((await api.call('PUT', '/api/applications/A01/decision', { as, body: { decision: 'Pass' } })).status, 403, as);
  }
  const saved = await exec('PUT', '/api/applications/A01/decision', { decision: 'Fail', applicationId: 'A02' });
  assert.deepEqual(saved.json, { decision: 'Fail' });
  assert.deepEqual((await exec('PUT', '/api/applications/A01/decision', { decision: 'Pass' })).json, { decision: 'Pass' });
  const a02 = (await exec('GET', '/api/applications/A02')).json.application;
  assert.equal(a02.decision, null);
  const student = await api.call('GET', '/api/applications/A01', { as: 'studentA' });
  assert.equal(student.json.application.result, null);
  assert.doesNotMatch(student.text, /"decision"|"Pass"/);
  assert.deepEqual((await api.call('GET', '/api/notifications', { as: 'studentA' })).json, { notifications: [] });
});

test('R8 publishing a result is final, tells only that applicant, and leaves the other application alone', async () => {
  const noDecision = await exec('POST', '/api/applications/A02/result');
  assert.equal(noDecision.status, 409);
  assert.equal(noDecision.json.error.code, 'result_unavailable');
  assert.equal((await api.call('POST', '/api/applications/A01/result', { as: 'int-content' })).status, 403);
  const published = await exec('POST', '/api/applications/A01/result');
  assert.equal(published.status, 200);
  assert.deepEqual(published.json, { result: 'Pass' });
  assert.equal((await exec('POST', '/api/applications/A01/result')).json.error.code, 'result_unavailable');
  assert.equal((await exec('PUT', '/api/applications/A01/decision', { decision: 'Fail' })).json.error.code, 'decision_unavailable');

  const notifications = await api.call('GET', '/api/notifications', { as: 'studentA' });
  assert.deepEqual(notifications.json, { notifications: [{ id: 'N-A01', applicationId: 'A01', result: 'Pass', message: 'Content: Pass' }] });
  assert.deepEqual((await api.call('GET', '/api/notifications', { as: 'studentB' })).json, { notifications: [] });
  const mine = await api.call('GET', '/api/applications', { as: 'studentA' });
  assert.deepEqual(mine.json.applications.map((app) => [app.id, app.result]), [['A01', 'Pass'], ['A02', null]]);
  const a02 = (await exec('GET', '/api/applications/A02')).json.application;
  assert.equal(a02.result, null);
  assert.equal(a02.assessment, null);
});

test('S4 notifications are for Applicants only, and the note never reaches an Applicant or an Interviewer', async () => {
  for (const as of ['exec', 'int-content']) {
    assert.equal((await api.call('GET', '/api/notifications', { as })).status, 403, as);
  }
  const reads = [
    ['studentA', 'GET', '/api/applications'], ['studentA', 'GET', '/api/applications/A01'], ['studentA', 'GET', '/api/notifications'],
    ['int-content', 'GET', '/api/applications'], ['int-content', 'GET', '/api/applications/A01'],
    ['int-comms', 'GET', '/api/applications'], ['int-comms', 'GET', '/api/applications/A02'], ['int-comms', 'GET', '/api/applications/A01'],
    ['studentB', 'GET', '/api/applications/A01'], ['studentB', 'GET', '/api/applications'],
    ['int-content', 'POST', '/api/applications/A01/assessment'],
  ];
  for (const [as, method, path] of reads) {
    const answer = await api.call(method, path, { as, body: method === 'POST' ? { rating: 3, feedback: 'again' } : undefined });
    assert.ok(answer.status < 500, as + ' ' + path);
    assert.ok(!answer.text.includes(note), as + ' ' + method + ' ' + path + ' leaked the note');
    assert.doesNotMatch(answer.text, /"note"|"decision"/, as + ' ' + path);
  }
  const execView = await exec('GET', '/api/applications/A01');
  assert.equal(execView.json.application.note, note);
  assert.equal(execView.json.application.decision, 'Pass');
});
