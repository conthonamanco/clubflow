import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { serverRoot } from '../src/config.js';

test('A port already in use stops the server with a one-line message, not a stack trace', async () => {
  const blocker = createServer().listen(0);
  await once(blocker, 'listening');
  const { port } = blocker.address();
  let child;
  try {
    child = spawn(process.execPath, ['src/index.js'], { cwd: serverRoot, env: { ...process.env, PORT: String(port) } });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    const [code] = await once(child, 'exit', { signal: AbortSignal.timeout(10_000) });
    assert.notEqual(code, 0);
    assert.match(output, new RegExp('port ' + port + ' is already in use'));
    assert.doesNotMatch(output, /TypeError|at .*\.js:\d+/);
  } finally {
    child?.kill();
    blocker.close();
  }
});

// Loaded before src/index.js: every listen fails as it does without permission for the port.
const refuseListen = `import { Server } from 'node:net';
Server.prototype.listen = function (port) {
  process.nextTick(() => this.emit('error', Object.assign(new Error('listen EACCES: permission denied 0.0.0.0:' + port), { code: 'EACCES' })));
  return this;
};`;

test('A port the server may not use is reported without the advice to stop another process', async () => {
  const preload = 'data:text/javascript,' + encodeURIComponent(refuseListen);
  const child = spawn(process.execPath, ['--import', preload, 'src/index.js'], { cwd: serverRoot, env: { ...process.env, PORT: '80' } });
  try {
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    const [code] = await once(child, 'exit', { signal: AbortSignal.timeout(10_000) });
    assert.notEqual(code, 0);
    assert.match(output, /listen EACCES: permission denied 0\.0\.0\.0:80\. Set PORT in server\/\.env/);
    assert.doesNotMatch(output, /stop the other process|already in use/);
  } finally {
    child.kill();
  }
});
