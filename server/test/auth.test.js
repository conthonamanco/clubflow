import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { config } from '../src/config.js';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

// Every endpoint of docs/api/README.md that needs a token.
export const protectedEndpoints = [
  ['GET', '/api/campaign/draft'], ['PUT', '/api/campaign/draft'], ['POST', '/api/campaign/publish'],
  ['GET', '/api/setup'], ['PUT', '/api/setup'],
  ['GET', '/api/applications'], ['POST', '/api/applications'], ['GET', '/api/applications/A01'],
  ['GET', '/api/applications/A01/cv'], ['PATCH', '/api/applications/A01/review'],
  ['GET', '/api/schedule'], ['POST', '/api/schedule/generate'], ['POST', '/api/schedule/check'],
  ['POST', '/api/schedule/save'], ['POST', '/api/campaign/close'], ['POST', '/api/schedule/confirm'],
  ['POST', '/api/schedule/complete'], ['POST', '/api/applications/A01/assessment'],
  ['PUT', '/api/applications/A01/decision'], ['POST', '/api/applications/A01/result'], ['GET', '/api/notifications'],
];

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

test('Sign-in answers a JWT signed with JWT_SECRET, HS256, expiring within 24 hours, with the role of the account', async () => {
  const answer = await api.call('POST', '/api/auth/login', { body: { email: 'studenta@clubflow.test', password: 'studenta-demo' } });
  assert.equal(answer.status, 200);
  assert.deepEqual(answer.json.user, { id: 'u-studenta', name: 'Student A', role: 'applicant' });
  const payload = jwt.verify(answer.json.token, config.jwtSecret, { algorithms: ['HS256'] });
  assert.equal(payload.sub, 'u-studenta');
  assert.equal(payload.role, 'applicant');
  const now = Math.floor(Date.now() / 1000);
  assert.ok(payload.exp > now && payload.exp - now <= 24 * 3600, 'exp is at most 24 hours ahead');
  assert.equal(jwt.decode(answer.json.token, { complete: true }).header.alg, 'HS256');
});

test('Sign-in ignores letter case in the e-mail and a role sent in the body', async () => {
  const answer = await api.call('POST', '/api/auth/login', {
    body: { email: 'StudentA@ClubFlow.test', password: 'studenta-demo', role: 'executive' },
  });
  assert.equal(answer.status, 200);
  assert.equal(answer.json.user.role, 'applicant');
  assert.equal(jwt.verify(answer.json.token, config.jwtSecret).role, 'applicant');
});

test('A wrong password and an unknown e-mail get the same 401 answer', async () => {
  const wrong = await api.call('POST', '/api/auth/login', { body: { email: 'studenta@clubflow.test', password: 'wrong' } });
  const unknown = await api.call('POST', '/api/auth/login', { body: { email: 'nobody@clubflow.test', password: 'studenta-demo' } });
  assert.equal(wrong.status, 401);
  assert.deepEqual(unknown.json, wrong.json);
  assert.equal(unknown.status, wrong.status);
  assert.equal(wrong.json.error.code, 'invalid_credentials');
  const ok = await api.call('POST', '/api/auth/login', { body: { email: 'exec@clubflow.test', password: 'exec-demo' } });
  assert.equal(ok.status, 200);
});

test('An empty sign-in form gets 400 with a message per field', async () => {
  const answer = await api.call('POST', '/api/auth/login', { body: { email: '', password: '' } });
  assert.equal(answer.status, 400);
  assert.deepEqual(Object.keys(answer.json.error.fields).sort(), ['email', 'password']);
  const wrongType = await api.call('POST', '/api/auth/login', { body: { email: ['exec@clubflow.test'], password: 7 } });
  assert.equal(wrongType.status, 400);
});

test('The users table holds no demo password as text', async () => {
  const { rows } = await api.db.query('SELECT email, password_hash FROM users');
  for (const password of ['exec-demo', 'studenta-demo', 'studentb-demo', 'content-demo', 'comms-demo']) {
    assert.ok(rows.every((row) => !row.password_hash.includes(password)));
  }
  const exec = rows.find((row) => row.email === 'exec@clubflow.test');
  assert.match(exec.password_hash, /^\$2[aby]\$/);
  assert.equal((await api.call('POST', '/api/auth/login', { body: { email: 'exec@clubflow.test', password: 'exec-demo' } })).status, 200);
});

test('Every protected endpoint answers 401 to no token, another secret, alg none, an expired token and an edited payload', async () => {
  const valid = await api.signIn('exec');
  const [header, , signature] = valid.split('.');
  const claims = { sub: 'u-exec', role: 'executive', name: 'Club Executive' };
  const bad = {
    none: null,
    otherSecret: jwt.sign(claims, 'wrong-secret', { expiresIn: '1h' }),
    algNone: encode({ alg: 'none', typ: 'JWT' }) + '.' + encode({ ...claims, exp: Math.floor(Date.now() / 1000) + 3600 }) + '.',
    expired: jwt.sign({ ...claims, exp: Math.floor(Date.now() / 1000) - 60 }, config.jwtSecret),
    edited: header + '.' + encode({ sub: 'u-studenta', role: 'executive', exp: Math.floor(Date.now() / 1000) + 3600 }) + '.' + signature,
    garbage: 'demo-u-exec',
  };
  for (const [method, path] of protectedEndpoints) {
    for (const [kind, token] of Object.entries(bad)) {
      const answer = await api.call(method, path, { token, body: method === 'GET' ? undefined : {} });
      assert.equal(answer.status, 401, method + ' ' + path + ' with ' + kind);
      assert.equal(answer.json.error.code, 'sign_in', method + ' ' + path + ' with ' + kind);
    }
  }
});
