// Runs tools/contract-check.mjs on each docs/api file the way the graders do: before every file,
// `npm run seed` and a fresh `npm start`; then the union of covered endpoints.
//
//   node checks/pa4/contract-each.mjs [--port 3101] [--only 04-applications.md]
//
// Same as `npm run seed` and `npm start`, without npm in between. The server reads server/.env (or the environment) for DATABASE_URL and JWT_SECRET.
// Writes checks/pa4/contract-each.txt (the checker's output per file) and contract-each.json.
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const server = path.join(root, 'server');
const here = path.join(root, 'checks', 'pa4');
const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const port = arg('--port', '3101');
const base = 'http://localhost:' + port;
const files = arg('--only', null) ? [arg('--only')] :
  readdirSync(path.join(root, 'docs', 'api')).filter((name) => name.endsWith('.md') && name !== 'README.md').sort();
const env = { ...process.env, PORT: port };

async function waitForServer(child) {
  const started = Date.now();
  while (Date.now() - started < 30000) {
    if (child.exitCode !== null) throw new Error('the server stopped with code ' + child.exitCode);
    try {
      await fetch(base + '/api/campaign');
      return Date.now() - started;
    } catch { await new Promise((resolve) => setTimeout(resolve, 200)); }
  }
  throw new Error('the server did not answer within 30 s');
}

let log = '';
const summary = { files: {}, endpoints: [], covered: new Set(), fails: 0 };
for (const file of files) {
  const seed = spawnSync(process.execPath, ['src/db/seed.js'], { cwd: server, env, encoding: 'utf8' });
  if (seed.status !== 0) throw new Error('seed failed: ' + seed.stdout + seed.stderr);
  const child = spawn(process.execPath, ['src/index.js'], { cwd: server, env, stdio: 'ignore' });
  try {
    const ms = await waitForServer(child);
    const json = path.join(here, '.contract-' + file + '.json');
    const run = spawnSync(process.execPath, [path.join(root, 'tools', 'contract-check.mjs'), '--base', base, '--repo', root,
      '--only', file, '--json', json], { cwd: root, encoding: 'utf8' });
    const report = JSON.parse(readFileSync(json, 'utf8'));
    rmSync(json);
    summary.endpoints = report.endpoints;
    report.covered.forEach((endpoint) => summary.covered.add(endpoint));
    summary.fails += report.fails;
    summary.files[file] = { fails: report.fails, examples: report.examples.length, startMs: ms };
    log += '=== ' + file + ' (fresh seed, server answered after ' + ms + ' ms)\n' + run.stdout + '\n';
    console.log(file.padEnd(22), report.fails ? report.fails + ' FAIL' : 'pass', '(' + report.examples.length + ' examples)');
  } finally {
    child.kill();
  }
}
const uncovered = summary.endpoints.filter((endpoint) => !summary.covered.has(endpoint));
const tail = 'Endpoints covered: ' + (summary.endpoints.length - uncovered.length) + '/' + summary.endpoints.length +
  (uncovered.length ? ' (missing: ' + uncovered.join(', ') + ')' : '') + '\nFAIL lines: ' + summary.fails + '\n';
console.log(tail);
if (!arg('--only', null)) {
  writeFileSync(path.join(here, 'contract-each.txt'), log + tail);
  writeFileSync(path.join(here, 'contract-each.json'), JSON.stringify({ ...summary, covered: [...summary.covered], uncovered }, null, 1) + '\n');
}
process.exit(summary.fails ? 1 : 0);
