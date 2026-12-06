import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { serverRoot } from '../src/config.js';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const dist = path.join(serverRoot, '..', 'client', 'dist');

test('The built front end in client/dist is served at /, on the same origin as /api', async () => {
  assert.ok(existsSync(path.join(dist, 'index.html')), 'client/dist is missing: run npm run build in client/');
  const page = await api.call('GET', '/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(page.text, /<div id="root">/);
  const script = /src="(\/assets\/[^"]+\.js)"/.exec(page.text)[1];
  const asset = await api.call('GET', script);
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get('content-type'), /javascript/);
  assert.equal(asset.headers.get('access-control-allow-origin'), null);
  const apiStill = await api.call('GET', '/api/campaign');
  assert.equal(apiStill.status, 200);
  const unknownApi = await api.call('GET', '/api/assets/index.html');
  assert.equal(unknownApi.status, 404);
  assert.equal(unknownApi.json.error.code, 'not_found');
});
