import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { serverRoot } from '../src/config.js';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const injections = ["' OR '1'='1", "'; DROP TABLE users; --", "studenta@clubflow.test' --", '{"$ne": null}'];

test('S1 sign-in with SQL injection in either field fails, never 500, and the users table survives', async () => {
  for (const value of injections) {
    for (const body of [{ email: value, password: value }, { email: 'studenta@clubflow.test', password: value },
      { email: value + '@x.test', password: 'studenta-demo' }]) {
      const answer = await api.call('POST', '/api/auth/login', { body });
      assert.ok([400, 401].includes(answer.status), JSON.stringify(body) + ' answered ' + answer.status);
      assert.equal(answer.json.token, undefined);
    }
  }
  const objectValue = await api.call('POST', '/api/auth/login', { body: { email: { $ne: null }, password: { $ne: null } } });
  assert.equal(objectValue.status, 400);
  const { rows } = await api.db.query('SELECT count(*)::int AS n FROM users');
  assert.ok(rows[0].n >= 5);
  const ok = await api.call('POST', '/api/auth/login', { body: { email: 'studenta@clubflow.test', password: 'studenta-demo' } });
  assert.equal(ok.status, 200);
});

async function sourceFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(full));
    else if (entry.name.endsWith('.js')) files.push(full);
  }
  return files;
}

test('S1 no query in server/src is a template string or joined with +', async () => {
  const files = await sourceFiles(path.join(serverRoot, 'src'));
  assert.ok(files.length > 5);
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    assert.doesNotMatch(text, /query\(\s*`/, file + ' has a query in a template string');
    assert.doesNotMatch(text, /query\(\s*['"][^'"]*['"]\s*\+/, file + ' joins a query with +');
    assert.doesNotMatch(text, /\b(SELECT|INSERT|UPDATE|DELETE)\b[^'"\n]*['"]\s*\+\s*(req|body|params|query)\b/i, file);
  }
});

test('S2 without JWT_SECRET the server stops with a message; with it, it starts and signs in', async () => {
  const env = { ...process.env, JWT_SECRET: '', PORT: '0' };
  const stopped = spawn(process.execPath, ['src/index.js'], { cwd: serverRoot, env });
  let message = '';
  stopped.stderr.on('data', (chunk) => { message += chunk; });
  const [code] = await once(stopped, 'exit');
  assert.notEqual(code, 0);
  assert.match(message, /JWT_SECRET/);

  const running = spawn(process.execPath, ['src/index.js'], { cwd: serverRoot, env: { ...process.env, PORT: '0' } });
  try {
    let out = '';
    const port = await new Promise((resolve, reject) => {
      running.stdout.on('data', (chunk) => {
        out += chunk;
        const found = /port (\d+)/.exec(out);
        if (found) resolve(Number(found[1]));
      });
      running.on('exit', () => reject(new Error('server exited: ' + out)));
    });
    const answer = await fetch('http://127.0.0.1:' + port + '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'exec@clubflow.test', password: 'exec-demo' }),
    });
    assert.equal(answer.status, 200);
  } finally {
    running.kill();
  }
});

test('S2 no secret value or fallback in server/src, and process.env is read in config.js only', async () => {
  for (const file of await sourceFiles(path.join(serverRoot, 'src'))) {
    const text = await readFile(file, 'utf8');
    assert.doesNotMatch(text, /JWT_SECRET\s*(\|\||\?\?)/, file);
    assert.doesNotMatch(text, /postgres(ql)?:\/\/[^\s'"]*:[^\s'"@]*@/, file + ' holds a connection string with a password');
    if (!file.endsWith('config.js')) assert.doesNotMatch(text, /process\.env/, file + ' reads the environment');
  }
  const example = await readFile(path.join(serverRoot, '.env.example'), 'utf8');
  for (const name of ['PORT', 'DATABASE_URL', 'JWT_SECRET', 'UPLOAD_DIR', 'APP_NOW']) assert.match(example, new RegExp('^' + name + '=', 'm'));
  assert.match(example, /^JWT_SECRET=$/m);
});

test('S3 a request from another origin gets no Access-Control-Allow-Origin, on an answer and on a preflight', async () => {
  const origin = 'http://attacker.example';
  const answer = await api.call('POST', '/api/auth/login', {
    headers: { Origin: origin }, body: { email: 'exec@clubflow.test', password: 'exec-demo' },
  });
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.get('access-control-allow-origin'), null);
  const preflight = await api.call('OPTIONS', '/api/auth/login', {
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization' },
  });
  assert.equal(preflight.headers.get('access-control-allow-origin'), null);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), null);
  const token = await api.signIn('exec');
  const authed = await api.call('POST', '/api/auth/login', { token, headers: { Origin: origin }, body: { email: 'exec@clubflow.test', password: 'exec-demo' } });
  assert.equal(authed.headers.get('access-control-allow-origin'), null);
});

test('S1 a null character in a field or an id gets 400 or 404, never 500, and nothing changes', async () => {
  const nul = 'a\u0000b';
  const login = await api.call('POST', '/api/auth/login', { body: { email: 'x' + nul + '@clubflow.test', password: nul } });
  assert.equal(login.status, 400);
  assert.ok(login.json.error.fields.email);
  const review = await api.call('PATCH', '/api/applications/A01/review', { as: 'exec', body: { status: 'rejected', note: nul } });
  assert.equal(review.status, 400);
  assert.ok(review.json.error.fields.note);
  const { id, ...draft } = (await api.call('GET', '/api/campaign/draft', { as: 'exec' })).json.campaign;
  const save = await api.call('PUT', '/api/campaign/draft', { as: 'exec', body: { ...draft, name: nul } });
  assert.equal(save.status, 400);
  assert.ok(save.json.error.fields.name);
  for (const path of ['/api/applications/%00', '/api/applications/A01%00', '/api/applications/%00/cv']) {
    const answer = await api.call('GET', path, { as: 'exec' });
    assert.equal(answer.status, 404, path);
    assert.equal(answer.json.error.code, 'not_found', path);
  }
  const a01 = await api.call('GET', '/api/applications/A01', { as: 'exec' });
  assert.equal(a01.status, 200);
  assert.equal(a01.json.application.status, 'submitted');
  assert.equal(a01.json.application.note, 'Strong feature-writing sample; ask about weekly availability.');
  assert.equal((await api.call('GET', '/api/campaign/draft', { as: 'exec' })).json.campaign.name, draft.name);
  assert.equal((await api.call('POST', '/api/auth/login', { body: { email: 'exec@clubflow.test', password: 'exec-demo' } })).status, 200);
});
