// Runs every check of BACKEND.md section 5 the way the graders do: before each check, `npm run seed`
// and a fresh `npm start`; then the check's requests through tools/contract-check.mjs. Status and field
// names decide, as for the graders; a value that differs from the example is counted too.
//
//   node checks/pa4/backend-checks.mjs [--port 3102] [--only R6]
//
// A check is a `### <id> …` heading under `## 5. Rules and checks`, with its http pairs and curl lines.
// S2 has commands instead of requests: this script runs the same two (the history search, and the
// server started with an empty JWT_SECRET).
// The server reads server/.env (or the environment) for DATABASE_URL and JWT_SECRET.
// Writes checks/pa4/backend-checks.txt.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const server = path.join(root, 'server');
const here = path.join(root, 'checks', 'pa4');
const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const port = arg('--port', '3102');
const only = arg('--only', null);
const base = 'http://localhost:' + port;
const env = { ...process.env, PORT: port };

const backend = readFileSync(path.join(root, 'BACKEND.md'), 'utf8');
const section = backend.split(/^## 5\. Rules and checks\s*$/m)[1].split(/^## /m)[0];
const checks = section.split(/^### /m).slice(1).map((text) => ({ id: text.split(/\s/)[0], text: '### ' + text }))
  .filter((check) => !only || check.id === only);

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

// The S2 commands of BACKEND.md, run from here.
function secretChecks() {
  const lines = [];
  let fails = 0;
  const history = spawnSync('git', ['log', '--all', '-p', '--no-color'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 30 }).stdout;
  const patterns = [
    ['a .env file', /^diff --git a\/\S*\.env b\//m],
    ['a connection string with a password', /postgres(?:ql)?:\/\/[^:@\s/'"]+:[^@\s'"]+@/],
    ['a JWT_SECRET with a value', /JWT_SECRET=[\w+/=-]{16,}/],
    ['a JWT', /eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/],
  ];
  for (const [what, pattern] of patterns) {
    const found = pattern.test(history);
    if (found) fails += 1;
    lines.push((found ? 'FAIL' : 'PASS') + '  S2  no ' + what + ' in any commit of any branch');
  }
  const start = spawnSync(process.execPath, ['src/index.js'], { cwd: server, env: { ...env, JWT_SECRET: '' }, encoding: 'utf8', timeout: 20000 });
  const stopped = start.status === 1 && /JWT_SECRET is not set/.test(start.stderr) && !/\bat .*\.js:\d+/.test(start.stderr);
  if (!stopped) fails += 1;
  lines.push((stopped ? 'PASS' : 'FAIL') + '  S2  started with an empty JWT_SECRET: exit ' + start.status + ', "' + start.stderr.trim() + '"');
  return { fails, examples: 5, text: lines.join('\n') + '\n' };
}

let log = '';
let fails = 0;

// Every test named in the table of section 5 exists in server/test/.
const testsText = readdirSync(path.join(server, 'test')).filter((name) => name.endsWith('.test.js'))
  .map((name) => readFileSync(path.join(server, 'test', name), 'utf8')).join('\n');
const named = [...section.split(/^### /m)[0].matchAll(/`([RS]\d [^`]+)`/g)].map((match) => match[1]);
const unknown = named.filter((name) => !testsText.includes("test('" + name + "'") && !testsText.includes('test("' + name + '"'));
fails += unknown.length;
log += '=== test names in the table: ' + (named.length - unknown.length) + '/' + named.length + ' found in server/test/\n' +
  unknown.map((name) => 'FAIL  no test named "' + name + '"\n').join('') + '\n';
console.log('tests', unknown.length ? unknown.length + ' unknown' : 'all ' + named.length + ' found');

for (const check of checks) {
  if (check.id === 'S2') {
    const result = secretChecks();
    fails += result.fails;
    log += '=== S2 (commands)\n' + result.text + '\n';
    console.log('S2'.padEnd(4), result.fails ? result.fails + ' FAIL' : 'pass', '(commands)');
    continue;
  }
  // A copy of the repository's documents with this check as the only file to send.
  const repo = mkdtempSync(path.join(tmpdir(), 'clubflow-check-'));
  mkdirSync(path.join(repo, 'docs', 'api'), { recursive: true });
  for (const name of ['README.md', '01-auth.md']) cpSync(path.join(root, 'docs', 'api', name), path.join(repo, 'docs', 'api', name));
  for (const name of ['BACKEND.md', 'FRONTEND.md']) cpSync(path.join(root, name), path.join(repo, name));
  cpSync(path.join(here, 'files'), path.join(repo, 'checks', 'pa4', 'files'), { recursive: true });
  const file = 'check-' + check.id + '.md';
  writeFileSync(path.join(repo, 'docs', 'api', file), check.text);

  const seed = spawnSync(process.execPath, ['src/db/seed.js'], { cwd: server, env, encoding: 'utf8' });
  if (seed.status !== 0) throw new Error('seed failed: ' + seed.stdout + seed.stderr);
  const child = spawn(process.execPath, ['src/index.js'], { cwd: server, env, stdio: 'ignore' });
  try {
    const ms = await waitForServer(child);
    const json = path.join(repo, 'report.json');
    const run = spawnSync(process.execPath, [path.join(root, 'tools', 'contract-check.mjs'), '--base', base, '--repo', repo,
      '--only', file, '--json', json], { cwd: repo, encoding: 'utf8' });
    const report = JSON.parse(readFileSync(json, 'utf8'));
    // Run as the graders run it (values are notes); a value that differs from the example counts here too.
    // A PDF answer shows no body in the example, so its bytes are not a difference.
    const differences = report.examples.flatMap((example) => (example.notes || [])
      .filter((note) => !note.startsWith('the example shows no body')).map((note) => example.where + '  ' + note));
    fails += report.fails + differences.length;
    log += '=== ' + check.id + ' (fresh seed, server answered after ' + ms + ' ms)\n' + run.stdout.replace(/^contract-check —.*\n/m, '') +
      differences.map((line) => 'VALUE ' + line + '\n').join('') + '\n';
    for (const line of differences) console.log('  VALUE ' + line);
    console.log(check.id.padEnd(4), report.fails + differences.length ? report.fails + ' FAIL, ' + differences.length + ' value(s) differ' : 'pass', '(' + report.examples.length + ' requests)');
  } finally {
    child.kill();
    rmSync(repo, { recursive: true, force: true });
  }
}
const tail = 'Checks: ' + checks.length + ', FAIL lines: ' + fails + '\n';
console.log(tail);
if (!only) writeFileSync(path.join(here, 'backend-checks.txt'), log + tail);
process.exit(fails ? 1 : 0);
