import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { runSeed } from '../src/db/seed.js';
import { config } from '../src/config.js';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

async function snapshot() {
  const tables = ['users', 'campaigns', 'departments', 'positions', 'interviewers', 'interviewer_positions', 'rooms',
    'applications', 'schedules', 'schedule_rows', 'assessments', 'notifications'];
  const state = {};
  for (const table of tables) {
    const { rows } = await api.db.query('SELECT * FROM ' + table + ' ORDER BY 1');
    state[table] = rows.map((row) => ({ ...row, password_hash: row.password_hash ? 'hash' : undefined }));
  }
  state.files = (await readdir(config.uploadDir)).filter((name) => name.startsWith('seed-')).sort();
  return state;
}

test('Seed run twice gives the same state, with the demo story and no stray rows', async () => {
  const first = await snapshot();
  await runSeed();
  const second = await snapshot();
  assert.deepEqual(second, first);
  assert.deepEqual(first.applications.map((row) => [row.id, row.owner_id, row.position_id, row.status]).slice(0, 2),
    [['A01', 'u-studenta', 'content', 'submitted'], ['A02', 'u-studenta', 'comms', 'submitted']]);
  assert.equal(first.applications.find((row) => row.id === 'A09').owner_id, 'u-studentb');
  assert.ok(first.applications.find((row) => row.id === 'A01').note.length > 0);
  assert.equal(first.files.length, first.applications.length);
});

test('No person is both an applicant and an interviewer', async () => {
  const { rows } = await api.db.query('SELECT DISTINCT a.owner_id FROM applications a JOIN interviewers i ON i.user_id = a.owner_id');
  assert.deepEqual(rows, []);
});

test('An unknown API path answers 404 in the error shape', async () => {
  const answer = await api.call('GET', '/api/no-such-thing');
  assert.equal(answer.status, 404);
  assert.deepEqual(answer.json, { error: { code: 'not_found', message: 'The requested record was not found.', fields: {}, details: {} } });
});

test('Broken JSON answers 400 bad_body, not 500', async () => {
  const answer = await api.call('POST', '/api/auth/login', { raw: '{"email": ', headers: { 'Content-Type': 'application/json' } });
  assert.equal(answer.status, 400);
  assert.equal(answer.json.error.code, 'bad_body');
  assert.doesNotMatch(answer.text, /at .*\.js|SyntaxError/);
});
