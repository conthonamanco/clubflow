// Shared by the tests: a freshly seeded database, the app on a free port, and real HTTP requests.
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/db/seed.js';
import { pool } from '../src/db/pool.js';

export const accounts = {
  exec: ['exec@clubflow.test', 'exec-demo'],
  studentA: ['studenta@clubflow.test', 'studenta-demo'],
  studentB: ['studentb@clubflow.test', 'studentb-demo'],
  'int-content': ['content@clubflow.test', 'content-demo'],
  'int-comms': ['comms@clubflow.test', 'comms-demo'],
};

// Seeds, starts the app and returns helpers bound to it. Call `stop()` in `after`.
export async function startApi() {
  await runSeed();
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const tokens = {};

  async function call(method, path, { token, as, body, form, headers = {}, raw } = {}) {
    const auth = token ?? (as ? await signIn(as) : null);
    const sent = { ...headers };
    if (auth) sent.Authorization = 'Bearer ' + auth;
    let payload = raw ?? form;
    if (body !== undefined) {
      sent['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const response = await fetch(base + path, { method, headers: sent, body: payload });
    const text = await response.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not JSON: a PDF or an empty body */ }
    return { status: response.status, headers: response.headers, json, text };
  }

  async function signIn(name) {
    if (tokens[name]) return tokens[name];
    const [email, password] = accounts[name];
    const answer = await call('POST', '/api/auth/login', { body: { email, password } });
    if (answer.status !== 200) throw new Error('sign-in as ' + name + ' answered ' + answer.status);
    tokens[name] = answer.json.token;
    return tokens[name];
  }

  async function stop() {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }

  return { base, call, signIn, stop, db: pool };
}

// A multipart application body; `cv` is { bytes, name, type }.
export function applicationForm(fields, cv) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  if (cv) form.append('cv', new Blob([cv.bytes], { type: cv.type ?? 'application/pdf' }), cv.name ?? 'cv.pdf');
  return form;
}

export const pdfBytes = (size = 1024) => {
  const bytes = Buffer.alloc(size, 0x20);
  bytes.write('%PDF-1.4\n', 0, 'latin1');
  return bytes;
};
