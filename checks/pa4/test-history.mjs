// The two history checks of rubric criterion 7, run the way the graders describe them.
//
//   node checks/pa4/test-history.mjs
//
// Written first: for each id R1–R8 and S1–S5, the first commit whose server/test/ holds a test named
// with that id is checked out (a detached worktree under tmp/), the file holding it is run there with
// only that id's tests, and at least one of them must fail.
// Not weakened: each test file as it was when first committed is run against the current code; a test
// that fails there is listed with the reason the log and the contract give for the change.
// Needs server/node_modules and DATABASE_URL (or server/.env) pointing at a test database.
// Writes checks/pa4/test-history.txt.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const server = path.join(root, 'server');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
const ids = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'S1', 'S2', 'S3', 'S4', 'S5'];

// The environment the server needs, from the environment or server/.env, with a fresh secret.
const env = { ...process.env };
const envFile = path.join(server, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = /^([A-Z_]+)=(.*)$/.exec(line);
    if (match && env[match[1]] === undefined) env[match[1]] = match[2];
  }
}
if (!env.DATABASE_URL) throw new Error('Set DATABASE_URL to a test database.');
env.JWT_SECRET = 'test-history-' + Date.now();

// Why a first version fails against the current code, as AI-LOG.md and docs/api `## Changes` record it.
const reasons = {
  'S5 a CV of 5 MiB + 1 byte, an HTML file named cv.pdf and a PDF named ../../index.js are refused and nothing is written':
    'rule changed: a real PDF named ../../index.js is now stored (docs/api/04-applications.md Changes 2026-12-07, contract 9fe9766, AI-LOG T10)',
  'S5 a PDF of exactly 5 MiB named ../../evil.pdf is stored under a name the server makes, and served as application/pdf':
    'follows from the line above: the ../../index.js upload is now stored as the Design application of Student B, so this second Design application gets 409 duplicate',
  'S4 an Applicant sees only their own applications, without the note, the decision or the assessment':
    'test fault: ownership read from the form e-mail, which R3 sends as Student B; fixed to read owner_id in a separate commit (AI-LOG T6)',
  'R1 publish refuses to remove a position that has applications, and allows removing one that has none':
    'test fault: assumed Design had no applications, while the seed (contract T2) gives Design two; fixed with a fourth position in a separate commit (AI-LOG T5)',
};

const testNames = (text) => [...text.matchAll(/^test\((['"])(.*?)\1/gm)].map((match) => match[2]);
const commits = git('log', '--reverse', '--format=%h', '--', 'server/test').trim().split('\n');

// The first commit and file for each id.
const firstFor = {};
for (const commit of commits) {
  const files = git('ls-tree', '--name-only', commit, 'server/test/').trim().split('\n').filter((name) => name.endsWith('.test.js'));
  for (const file of files) {
    const names = testNames(git('show', commit + ':' + file));
    for (const id of ids) {
      if (!firstFor[id] && names.some((name) => name.startsWith(id + ' '))) firstFor[id] = { commit, file };
    }
  }
}

const worktrees = path.join(root, 'tmp', 'test-history');
mkdirSync(worktrees, { recursive: true });
function worktree(commit) {
  const dir = path.join(worktrees, commit);
  if (!existsSync(dir)) {
    git('worktree', 'add', '--detach', '--force', dir, commit);
    cpSync(path.join(server, 'node_modules'), path.join(dir, 'server', 'node_modules'), { recursive: true });
  }
  return dir;
}

function run(cwd, file, pattern) {
  const args = ['--test', '--test-concurrency=1', '--test-reporter=tap'];
  if (pattern) args.push('--test-name-pattern', pattern);
  args.push(file);
  const result = spawnSync(process.execPath, args, { cwd, env: { ...env, UPLOAD_DIR: 'uploads' }, encoding: 'utf8', timeout: 240000 });
  const lines = result.stdout.split('\n');
  const failed = lines.filter((line) => /^not ok \d+ - /.test(line)).map((line) => line.replace(/^not ok \d+ - /, '').replace(/ # .*$/, ''));
  const passed = lines.filter((line) => /^ok \d+ - /.test(line)).map((line) => line.replace(/^ok \d+ - /, '').replace(/ # .*$/, ''));
  return { failed, passed };
}

let out = '# Test history checks (rubric criterion 7)\n\n## Written first\n\n';
let problems = 0;
for (const id of ids) {
  const first = firstFor[id];
  if (!first) { out += `FAIL  ${id}: no test named with this id\n`; problems += 1; continue; }
  const dir = worktree(first.commit);
  const { failed, passed } = run(path.join(dir, 'server'), path.relative('server', first.file), '^' + id + ' ');
  const red = failed.filter((name) => name.startsWith(id + ' '));
  const subject = git('log', '-1', '--format=%s', first.commit).trim();
  if (!red.length) problems += 1;
  out += `${red.length ? 'PASS' : 'FAIL'}  ${id}: first in ${first.commit} (${first.file}, "${subject}"): ${red.length} of ${red.length + passed.length} ${id} test(s) fail there\n`;
  console.log(id, first.commit, red.length ? 'red' : 'NOT red');
}

out += '\n## Not weakened: each test file as first committed, run against the current code\n\n';
const head = git('rev-parse', '--short', 'HEAD').trim();
const current = worktree(head);
const files = git('ls-tree', '--name-only', 'HEAD', 'server/test/').trim().split('\n').filter((name) => name.endsWith('.test.js'));
for (const file of files) {
  const firstCommit = git('log', '--diff-filter=A', '--format=%h', '--', file).trim().split('\n').pop();
  const copy = path.join(current, 'server', 'test', 'first-' + path.basename(file));
  writeFileSync(copy, git('show', firstCommit + ':' + file));
  const { failed, passed } = run(path.join(current, 'server'), path.relative(path.join(current, 'server'), copy));
  rmSync(copy);
  out += `${failed.length ? 'DIFF' : 'PASS'}  ${file} as of ${firstCommit}: ${passed.length} pass, ${failed.length} fail\n`;
  for (const name of failed) out += `        fails now: ${name}\n          why: ${reasons[name] || 'NOT EXPLAINED'}\n`;
  console.log(file, firstCommit, failed.length ? failed.length + ' fail' : 'pass');
}

for (const dir of [...new Set(Object.values(firstFor).map((first) => first.commit)), head]) {
  git('worktree', 'remove', '--force', path.join(worktrees, dir));
}
writeFileSync(path.join(root, 'checks', 'pa4', 'test-history.txt'), out);
console.log(problems ? problems + ' id(s) not red at their first commit' : 'every id red at its first commit');
