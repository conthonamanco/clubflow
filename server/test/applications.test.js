import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { config, serverRoot } from '../src/config.js';
import { applicationForm, pdfBytes, startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const MiB = 1024 * 1024;
const words = (n) => Array.from({ length: n }, (_, i) => 'word' + i).join(' ');
const fieldsFor = (overrides = {}) => ({
  positionId: 'content', studentId: 'DEMO-B', name: 'Student B', email: 'studentb@clubflow.test',
  statement: 'I want to help.', slots: '["09:00"]', ...overrides,
});
const apply = (as, fields, cv = { bytes: pdfBytes() }) =>
  api.call('POST', '/api/applications', { as, form: applicationForm(fieldsFor(fields), cv) });

async function stored() {
  const { rows } = await api.db.query('SELECT count(*)::int AS n FROM applications');
  return { rows: rows[0].n, files: (await readdir(config.uploadDir)).length };
}

const campaign = async () => (await api.call('GET', '/api/campaign/draft', { as: 'exec' })).json.campaign;
const publishWith = async (changes) => {
  const { id, ...body } = await campaign();
  return api.call('POST', '/api/campaign/publish', { as: 'exec', body: { ...body, ...changes } });
};

test('R2 an application breaking a field rule gets 400 per field and nothing is stored; a valid one gets 201', async () => {
  const start = await stored();
  const bad = await apply('studentB', {
    studentId: '', email: 'no', statement: words(301), slots: '["08:00", "09:00"]',
  }, { bytes: Buffer.from('<html>not a pdf</html>'), name: 'cv.pdf' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.json.error.fields).sort(), ['cv', 'email', 'slots', 'statement', 'studentId']);
  assert.equal(bad.json.error.fields.slots, 'Choose at least one club slot.');

  for (const fields of [{ slots: '[]' }, { slots: 'not json' }, { slots: '["09:00", "09:00"]' }, { statement: '' },
    { name: 'x'.repeat(121) }, { studentId: 'x'.repeat(41) }]) {
    const answer = await apply('studentB', fields);
    assert.equal(answer.status, 400, JSON.stringify(fields));
    assert.equal(Object.keys(answer.json.error.fields).length, 1, JSON.stringify(answer.json.error.fields));
  }
  const noCv = await api.call('POST', '/api/applications', { as: 'studentB', form: applicationForm(fieldsFor()) });
  assert.deepEqual(noCv.json.error.fields, { cv: 'Choose a PDF no larger than 5 MB.' });
  const unknown = await apply('studentB', { positionId: 'none' });
  assert.equal(unknown.status, 404);
  assert.deepEqual(await stored(), start);

  const ok = await apply('studentB', { statement: words(300), slots: '["09:40", "10:00"]' });
  assert.equal(ok.status, 201);
  assert.deepEqual(ok.json, { id: 'A10' });
  assert.deepEqual(await stored(), { rows: start.rows + 1, files: start.files + 1 });
  const read = await api.call('GET', '/api/applications/A10', { as: 'studentB' });
  assert.equal(read.status, 200);
  assert.equal(read.json.application.submittedAt, '2026-11-18T09:00');
  assert.equal(read.json.application.status, 'submitted');
  assert.equal(read.json.application.position, 'Content');
  assert.deepEqual(read.json.application.slots, ['09:40', '10:00']);
});

test('R2 an application while the campaign is not open gets 409 closed, before the fields, and nothing is stored', async () => {
  assert.equal((await publishWith({ opensAt: '2026-11-20T09:00' })).status, 200);
  const start = await stored();
  const closed = await apply('studentB', { positionId: 'design', email: 'no' });
  assert.equal(closed.status, 409);
  assert.equal(closed.json.error.code, 'closed');
  assert.deepEqual(await stored(), start);
  assert.equal((await publishWith({ opensAt: '2026-11-16T09:00' })).status, 200);
  assert.equal((await api.call('GET', '/api/campaign')).json.accepting, true);
});

test('R2 only an Applicant may apply, and the owner comes from the token, not the form', async () => {
  for (const as of ['exec', 'int-content']) {
    const answer = await apply(as, { positionId: 'design', ownerId: 'u-studentb' });
    assert.equal(answer.status, 403, as);
  }
  const { rows } = await api.db.query('SELECT owner_id FROM applications WHERE id = $1', ['A10']);
  assert.equal(rows[0].owner_id, 'u-studentb');
});

test('S5 a CV of 5 MiB + 1 byte and an HTML file named cv.pdf are refused and nothing is written', async () => {
  const start = await stored();
  const tooBig = await apply('studentB', { positionId: 'design' }, { bytes: pdfBytes(5 * MiB + 1) });
  assert.equal(tooBig.status, 400);
  assert.deepEqual(tooBig.json.error.fields, { cv: 'Choose a PDF no larger than 5 MB.' });
  const html = await apply('studentB', { positionId: 'design' },
    { bytes: Buffer.from('<!doctype html><script>alert(1)</script>'), name: 'cv.pdf', type: 'application/pdf' });
  assert.equal(html.status, 400);
  assert.ok(html.json.error.fields.cv);
  assert.deepEqual(await stored(), start);
});

test('S5 a PDF of exactly 5 MiB named ../../evil.pdf is stored under a name the server makes, and served as application/pdf', async () => {
  const bytes = pdfBytes(5 * MiB);
  const answer = await apply('studentB', { positionId: 'design' }, { bytes, name: '../../evil.pdf' });
  assert.equal(answer.status, 201);
  const { rows } = await api.db.query('SELECT cv_name, cv_file FROM applications WHERE id = $1', [answer.json.id]);
  assert.match(rows[0].cv_file, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/);
  assert.equal(rows[0].cv_name, 'evil.pdf');
  assert.ok(existsSync(path.join(config.uploadDir, rows[0].cv_file)));
  assert.ok(!existsSync(path.resolve(config.uploadDir, '../../evil.pdf')));
  assert.ok(!existsSync(path.resolve(config.uploadDir, '..', 'evil.pdf')));
  const cv = await fetch(api.base + '/api/applications/' + answer.json.id + '/cv', {
    headers: { Authorization: 'Bearer ' + await api.signIn('studentB') },
  });
  assert.equal(cv.status, 200);
  assert.equal(cv.headers.get('content-type'), 'application/pdf');
  assert.match(cv.headers.get('content-disposition'), /evil\.pdf/);
  assert.doesNotMatch(cv.headers.get('content-disposition'), /\.\./);
  assert.ok(Buffer.from(await cv.arrayBuffer()).equals(bytes));
});

test('R3 applying twice for one position gets 409 duplicate with the existing id, also when two requests race', async () => {
  const again = await apply('studentA', { positionId: 'content' });
  assert.equal(again.status, 409);
  assert.deepEqual(again.json.error, { code: 'duplicate', message: 'You already applied for this position.', fields: {}, details: { id: 'A01' } });
  const start = await stored();
  const [first, second] = await Promise.all([apply('studentA', { positionId: 'design' }), apply('studentA', { positionId: 'design' })]);
  const statuses = [first.status, second.status].sort();
  assert.deepEqual(statuses, [201, 409]);
  const created = [first, second].find((answer) => answer.status === 201).json.id;
  assert.equal([first, second].find((answer) => answer.status === 409).json.error.details.id, created);
  assert.deepEqual(await stored(), { rows: start.rows + 1, files: start.files + 1 });
  const duplicateFirst = await apply('studentA', { positionId: 'design', email: 'no' });
  assert.equal(duplicateFirst.json.error.code, 'duplicate');
  const list = await api.call('GET', '/api/applications', { as: 'studentA' });
  assert.deepEqual(list.json.applications.map((app) => app.positionId), ['content', 'comms', 'design']);
});

test('S4 an Applicant sees only their own applications, without the note, the decision or the assessment', async () => {
  const mine = await api.call('GET', '/api/applications', { as: 'studentA' });
  assert.equal(mine.status, 200);
  // The e-mail is what the form said, so ownership is read from the table.
  const { rows } = await api.db.query('SELECT id FROM applications WHERE owner_id = $1 ORDER BY length(id), id', ['u-studenta']);
  assert.deepEqual(mine.json.applications.map((app) => app.id), rows.map((row) => row.id));
  assert.equal(rows.length, 3);
  assert.doesNotMatch(mine.text, /Strong feature-writing sample/);
  for (const app of mine.json.applications) {
    assert.deepEqual(Object.keys(app), ['id', 'positionId', 'position', 'studentId', 'name', 'email', 'statement', 'slots',
      'cvName', 'submittedAt', 'status', 'interview', 'result']);
  }
  const one = await api.call('GET', '/api/applications/A01', { as: 'studentA' });
  assert.equal(one.status, 200);
  assert.equal(one.json.application.note, undefined);
  assert.doesNotMatch(one.text, /Strong feature-writing sample/);
  const studentB = await api.call('GET', '/api/applications', { as: 'studentB' });
  assert.deepEqual(studentB.json.applications.map((app) => app.id), ['A09', 'A10', studentB.json.applications[2].id]);
});

test("S4 another Applicant gets 403 on A01 and its CV, an unknown id 404, and the Executive sees the note", async () => {
  for (const pathName of ['/api/applications/A01', '/api/applications/A01/cv']) {
    const answer = await api.call('GET', pathName, { as: 'studentB' });
    assert.equal(answer.status, 403, pathName);
    assert.deepEqual(answer.json.error, { code: 'forbidden', message: 'You do not have access to this application.', fields: {}, details: {} });
    assert.doesNotMatch(answer.text, /Strong feature-writing sample|%PDF/);
  }
  assert.equal((await api.call('GET', '/api/applications/A99', { as: 'studentB' })).status, 404);
  assert.equal((await api.call('GET', '/api/applications/A99/cv', { as: 'exec' })).status, 404);
  const exec = await api.call('GET', '/api/applications/A01', { as: 'exec' });
  assert.equal(exec.status, 200);
  assert.equal(exec.json.application.note, 'Strong feature-writing sample; ask about weekly availability.');
  assert.equal(exec.json.application.decision, null);
  assert.equal(exec.json.application.assessment, null);
  const all = await api.call('GET', '/api/applications', { as: 'exec' });
  assert.ok(all.json.applications.length >= 12);
  const cv = await api.call('GET', '/api/applications/A01/cv', { as: 'studentA' });
  assert.equal(cv.status, 200);
  assert.equal(cv.headers.get('content-type'), 'application/pdf');
  assert.ok(cv.text.startsWith('%PDF-'));
});

test('S4 an Interviewer reads nothing before the schedule is confirmed', async () => {
  const list = await api.call('GET', '/api/applications', { as: 'int-content' });
  assert.deepEqual(list.json, { applications: [], confirmed: false, interviewsComplete: false });
  for (const pathName of ['/api/applications/A01', '/api/applications/A01/cv']) {
    const answer = await api.call('GET', pathName, { as: 'int-content' });
    assert.equal(answer.status, 403, pathName);
    assert.equal(answer.json.error.code, 'not_confirmed');
    assert.doesNotMatch(answer.text, /Strong feature-writing sample|%PDF/);
  }
});

test('S5 a real PDF named ../../index.js is stored under a name the server makes up, and src/index.js is untouched', async () => {
  // Student B has applied for each seeded position by now, so a fourth one is published first.
  const { positions } = await campaign();
  const video = { id: 'video', departmentId: positions[2].departmentId, title: 'Video', quota: 1, description: 'Film club events.', requirements: 'A short clip.' };
  assert.equal((await publishWith({ positions: [...positions, video] })).status, 200);
  const indexBefore = await readFile(path.join(serverRoot, 'src', 'index.js'));
  const start = await stored();
  const bytes = pdfBytes();
  const answer = await apply('studentB', { positionId: 'video' }, { bytes, name: '../../index.js', type: 'text/javascript' });
  assert.equal(answer.status, 201);
  assert.deepEqual(await stored(), { rows: start.rows + 1, files: start.files + 1 });
  const { rows } = await api.db.query('SELECT cv_name, cv_file FROM applications WHERE id = $1', [answer.json.id]);
  assert.match(rows[0].cv_file, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/);
  assert.equal(rows[0].cv_name, 'index.js.pdf');
  assert.ok((await readFile(path.join(config.uploadDir, rows[0].cv_file))).equals(bytes));
  assert.deepEqual(await readFile(path.join(serverRoot, 'src', 'index.js')), indexBefore);
  const cv = await fetch(api.base + '/api/applications/' + answer.json.id + '/cv', {
    headers: { Authorization: 'Bearer ' + await api.signIn('studentB') },
  });
  assert.equal(cv.status, 200);
  assert.equal(cv.headers.get('content-type'), 'application/pdf');
  assert.doesNotMatch(cv.headers.get('content-disposition'), /\.\.|\.js"?$/);
});

test('S5 a multipart body that cannot be read gets 400 bad_body, never 500, and nothing is stored', async () => {
  const start = await stored();
  const broken = [
    'garbage',
    '--x\r\nContent-Disposition: form-data; name="cv"; filename="cv.pdf"\r\nContent-Type: application/pdf\r\n\r\n%PDF-1.4 cut short',
    '--x\r\nthis is not a part header\r\n\r\n--x--\r\n',
  ];
  for (const raw of broken) {
    const answer = await api.call('POST', '/api/applications', {
      as: 'studentA', raw, headers: { 'Content-Type': 'multipart/form-data; boundary=x' },
    });
    assert.equal(answer.status, 400, raw);
    assert.equal(answer.json.error.code, 'bad_body', raw);
    assert.doesNotMatch(answer.text, /at .*\.js:\d+/);
  }
  assert.deepEqual(await stored(), start);
  const fine = await apply('studentA', { positionId: 'video', studentId: 'DEMO-A', name: 'Student A', email: 'studenta@clubflow.test' });
  assert.equal(fine.status, 201);
});
