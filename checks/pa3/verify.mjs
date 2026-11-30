import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dependencyPath = process.env.CLUBFLOW_BROWSER_TOOLS ?? 'tmp/browser-tools/package.json';
const { chromium } = createRequire(path.resolve(dependencyPath))('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CLUBFLOW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const origin = 'http://localhost:4173';
const apiOrigin = 'http://localhost:3001';
const log = { walkthrough: [], responsive: [], modes: {}, html: [], unexpectedRequests: [], pageErrors: [], searchRequests: null };
const release = new URL('../../', import.meta.url);
const app = new URL('../../client/', import.meta.url);
const roles = {
  exec: ['exec@clubflow.test', 'exec-demo', 'Executive home'],
  a: ['studenta@clubflow.test', 'studenta-demo', 'Applicant home'],
  b: ['studentb@clubflow.test', 'studentb-demo', 'Applicant home'],
  content: ['content@clubflow.test', 'content-demo', 'Interviewer home'],
  comms: ['comms@clubflow.test', 'comms-demo', 'Interviewer home'],
};
const routes = {
  visitor: [['/', 'Fall 2026 Recruitment'], ['/login', 'Sign in to ClubFlow'], ['/unknown', 'Page not found']],
  exec: [['/executive', 'Executive home'], ['/executive/campaign', 'Create Recruitment Campaign'],
    ['/executive/setup', 'Interview setup'], ['/executive/review', 'Application Review'],
    ['/executive/review?application=A01', 'Application Review'], ['/executive/schedule', 'Interview Scheduling'],
    ['/executive/results', 'Final Results']],
  a: [['/applicant', 'Applicant home'], ['/apply/content', 'Apply for a position'], ['/apply/comms', 'Apply for a position'],
    ['/applicant/applications', 'My applications'], ['/applicant/applications/A01', 'Application A01'],
    ['/applicant/applications/A02', 'Application A02'], ['/applicant/notifications', 'Notifications']],
  content: [['/interviewer', 'Interviewer home'], ['/interviewer/interviews', 'Assigned interviews'],
    ['/interviewer/interviews/A01', 'Assigned interview A01']],
  comms: [['/interviewer/interviews/A02', 'Assigned interview A02']],
};
const dataRoutes = {
  visitor: [routes.visitor[0]],
  exec: routes.exec.slice(1),
  a: routes.a.slice(1),
  content: routes.content.slice(1),
  comms: routes.comms,
};
const button = (page, name) => page.getByRole('button', { name, exact: true });
const link = (page, name) => page.getByRole('link', { name, exact: true });
const label = (page, name) => page.getByLabel(name, { exact: true });
const heading = (page, title) => page.getByRole('heading', { level: 1, name: title, exact: true });
const exactText = (page, text) => page.getByText(text, { exact: true });
const go = (page, route) => page.goto(origin + '/#' + route);
const sample = await readFile(new URL('mock/data/sample-cv.pdf', release));
const apiCalls = [];
const mockLogs = [];
const readme = await readFile(new URL('docs/api/README.md', release), 'utf8');
const endpoints = [...readme.matchAll(/^\| (GET|POST|PUT|PATCH) \| .(\/api\/[^ ]+). \|/gm)]
  .map(([, method, route]) => [method, new RegExp('^' + route.replace(/:\w+/g, '[^/]+') + '$')]);

function record(message) {
  log.walkthrough.push(message);
  console.log(message);
}

async function context(width = 1280) {
  const instance = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true });
  await instance.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    log.unexpectedRequests.push(url.origin);
    return route.abort();
  });
  const page = await instance.newPage();
  page.on('pageerror', (error) => log.pageErrors.push(error.message));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith('/api/')) return;
    apiCalls.push([request.method(), url.pathname]);
  });
  return { page, close: () => instance.close() };
}

async function signIn(page, role, target = '/login', expected = roles[role][2]) {
  await go(page, target);
  await heading(page, 'Sign in to ClubFlow').waitFor();
  await label(page, 'Email').fill(roles[role][0]);
  await label(page, 'Password').fill(roles[role][1]);
  await button(page, 'Sign in').click();
  await heading(page, expected).waitFor();
}

async function navigate(page, to, title) {
  await link(page, to).first().click();
  await heading(page, title).waitFor();
}

async function signedOut(page) {
  await button(page, 'Sign out').click();
  await heading(page, 'Fall 2026 Recruitment').waitFor();
}

async function download(page, trigger, file) {
  const waiting = page.waitForEvent('download');
  await trigger.click();
  const result = await waiting;
  assert.equal(result.suggestedFilename(), file);
  return readFile(await result.path());
}

async function collectHtml(page, route) {
  const name = (route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'public') + '.html';
  const html = await page.evaluate(() => '<!doctype html>\n' + document.documentElement.outerHTML);
  await writeFile(path.join('tmp/pa3-html', name), html);
  if (!log.html.includes(name)) log.html.push(name);
}

async function server(args, cwd, env, ready) {
  const process = spawn(globalThis.process.execPath, args, {
    cwd, env, stdio: ['ignore', 'pipe', 'inherit'],
  });
  let buffer = '';
  process.stdout.setEncoding('utf8');
  process.stdout.on('data', (chunk) => {
    buffer += chunk;
    if (args[0].includes('mock')) mockLogs.push(...chunk.trim().split(/\r?\n/));
  });
  try {
    for (let attempt = 0; attempt < 100 && !ready.test(buffer); attempt++) {
      if (process.exitCode !== null) throw Error('Server exited: ' + buffer);
      await new Promise((resolve) => setTimeout(resolve, 75));
    }
    assert.match(buffer, ready);
  } catch (error) {
    process.kill();
    throw error;
  }
  return async () => { process.kill(); if (process.exitCode === null) await once(process, 'exit'); };
}

const env = process.env;
const startMock = (mode) => server(['mock/server.mjs'], release, { ...env, MOCK_MODE: mode }, /listening on 3001/);
const startClient = (command, port) => server(['node_modules/vite/bin/vite.js', command, '--port', String(port), '--strictPort'], app, env, /Local:/);

async function fillApplication(page, { words = 'I want to write about campus clubs.', name = 'Student B', size = 0, invalid = false } = {}) {
  await label(page, 'Full name').fill(name);
  await label(page, 'Student ID').fill(name === 'Student A' ? 'DEMO-A' : 'DEMO-B');
  await label(page, 'Email').fill(name === 'Student A' ? roles.a[0] : roles.b[0]);
  await label(page, 'Motivation statement').fill(words);
  await page.getByRole('checkbox', { name: '09:00' }).check();
  const payload = size ? Buffer.concat([sample, Buffer.alloc(size - sample.length, 0x20)]) : sample;
  await label(page, 'CV (PDF, up to 5 MB)').setInputFiles({
    name: invalid ? 'sample.txt' : 'sample.pdf', mimeType: invalid ? 'text/plain' : 'application/pdf', buffer: payload,
  });
}

async function review(page, id, action) {
  await go(page, '/executive/review?application=' + id);
  await label(page, 'Internal note').fill('Screened ' + id);
  await button(page, action).click();
  await exactText(page, action === 'Reject' ? 'Application rejected.' : 'Application shortlisted.').waitFor();
}

async function walkthrough() {
  const { page, close } = await context();
  try {
    await go(page, '/');
    await heading(page, 'Fall 2026 Recruitment').waitFor();
    await link(page, 'Apply').first().click();
    await heading(page, 'Sign in to ClubFlow').waitFor();
    await label(page, 'Email').fill('invalid');
    await button(page, 'Sign in').click();
    await exactText(page, 'Enter a valid email.').waitFor();
    await label(page, 'Email').fill(roles.b[0]);
    await label(page, 'Password').fill(roles.b[1]);
    await button(page, 'Sign in').click();
    await heading(page, 'Apply for a position').waitFor();

    const before = apiCalls.length;
    await fillApplication(page, { words: Array(301).fill('word').join(' '), invalid: true });
    await button(page, 'Submit application').click();
    await exactText(page, 'Use at most 300 words; this has 301.').waitFor();
    await exactText(page, 'The CV must be a PDF file.').waitFor();
    assert.equal(apiCalls.slice(before).filter(([method]) => method === 'POST').length, 0);
    await fillApplication(page, { size: 5 * 1024 * 1024 + 1 });
    await button(page, 'Submit application').click();
    await exactText(page, 'The CV must be at most 5 MB.').waitFor();
    await fillApplication(page, { size: 5 * 1024 * 1024, words: Array(300).fill('word').join(' ') });
    await button(page, 'Submit application').click();
    await heading(page, 'Application A09').waitFor();
    await exactText(page, 'Application submitted.').waitFor();
    await go(page, '/apply/comms');
    await fillApplication(page);
    await button(page, 'Submit application').click();
    await heading(page, 'Application A10').waitFor();
    await navigate(page, 'My applications', 'My applications');
    await link(page, 'A10 · Communications').waitFor();
    assert.equal(await page.getByRole('row').count(), 3);
    assert.equal(await page.getByText('A01', { exact: false }).count(), 0);
    await signedOut(page);
    await signIn(page, 'a', '/apply/content', 'Apply for a position');
    await fillApplication(page, { name: 'Student A' });
    await button(page, 'Submit application').click();
    await heading(page, 'Application A01').waitFor();
    await page.getByText('You already applied for this position.', { exact: false }).waitFor();
    await go(page, '/executive/review');
    await heading(page, 'Access denied').waitFor();
    record('C1, C2, C5, C6: public apply, protected return, two positions, duplicate, role guards and PDF/word limits.');

    await signedOut(page);
    await signIn(page, 'exec');
    await navigate(page, 'Campaign setup', 'Create Recruitment Campaign');
    const campaignName = label(page, 'Campaign name');
    await campaignName.fill('');
    await button(page, 'Publish Campaign').click();
    await campaignName.getAttribute('aria-invalid').then((value) => assert.equal(value, 'true'));
    await campaignName.fill('Fall 2026 Recruitment');
    const closing = label(page, 'Application closing');
    await closing.fill('2026-11-14T17:00');
    await button(page, 'Publish Campaign').click();
    await exactText(page, 'Closing must be after opening.').waitFor();
    await label(page, 'Application opening').fill('2020-01-01T09:00');
    await closing.fill('2020-01-02T09:00');
    await button(page, 'Publish Campaign').click();
    await page.getByText('Closing must be later than the current time', { exact: false }).waitFor();
    await label(page, 'Application opening').fill('2026-11-16T09:00');
    assert.equal(await page.getByText('Closing must be later', { exact: false }).count(), 1);
    await closing.fill('2026-11-23T17:00');
    assert.equal(await page.getByText('Closing must be later', { exact: false }).count(), 0);
    await button(page, 'Add department').click();
    await button(page, 'Remove department').last().click();
    await button(page, 'Add position').click();
    await button(page, 'Publish Campaign').click();
    await exactText(page, 'Enter a whole number from 1 to 1000.').waitFor();
    await button(page, 'Remove position').last().click();
    await button(page, 'Save as Draft').click();
    await exactText(page, 'Draft saved.').waitFor();
    await button(page, 'Preview Campaign').click();
    await page.getByRole('heading', { name: 'Open positions' }).waitFor();
    await button(page, 'Publish Campaign').click();
    await exactText(page, 'Campaign published.').waitFor();
    await link(page, 'Interview setup').first().click();
    await label(page, 'Slot duration').selectOption('30');
    await button(page, 'Save interview setup').click();
    await exactText(page, 'Interview setup saved.').waitFor();
    await page.reload();
    await label(page, 'Slot duration').waitFor();
    assert.equal(await label(page, 'Slot duration').inputValue(), '30');
    await label(page, 'Slot duration').selectOption('20');
    await button(page, 'Save interview setup').click();
    await exactText(page, 'Interview setup saved.').waitFor();
    record('C3–C4: draft, preview, publish, missing fields, invalid dates, row controls, setup persistence.');

    await link(page, 'Application review').first().click();
    await label(page, 'Search applications').waitFor();
    const callsBeforeSearch = apiCalls.length;
    await label(page, 'Search applications').pressSequentially('Student A');
    await exactText(page, '2 matching applications').waitFor();
    log.searchRequests = apiCalls.length - callsBeforeSearch;
    assert.equal(log.searchRequests, 0);
    await link(page, 'A01 · Student A').click();
    const cv = await download(page, button(page, 'Download CV'), 'student-a.pdf');
    assert.equal(cv.subarray(0, 5).toString(), '%PDF-');
    await button(page, 'View CV').click();
    await page.getByTitle('CV preview').waitFor();
    await button(page, 'Hide CV preview').click();
    await page.screenshot({ path: 'tmp/pa3-review.png', fullPage: true });
    await label(page, 'Internal note').fill('A01 only');
    await link(page, 'A02 · Student A').click();
    await page.getByRole('heading', { name: 'Review A02' }).waitFor();
    await label(page, 'Internal note').waitFor();
    assert.equal(await label(page, 'Internal note').inputValue(), '');
    await link(page, 'A01 · Student A').click();
    await page.getByRole('heading', { name: 'Review A01' }).waitFor();
    await label(page, 'Internal note').waitFor();
    assert.equal(await label(page, 'Internal note').inputValue(), 'A01 only');
    await button(page, 'Save note').click();
    await exactText(page, 'Note saved.').waitFor();
    await button(page, 'Shortlist Candidate').click();
    await exactText(page, 'Application shortlisted.').waitFor();
    assert.match(await page.getByRole('row', { name: /^A02/ }).innerText(), /Submitted/);
    await link(page, 'Close details').click();
    assert.equal(await label(page, 'Search applications').inputValue(), 'Student A');
    const csv = await download(page, button(page, 'Export CSV'), 'clubflow-applications.csv');
    assert.match(csv.toString(), /A01/);
    assert.doesNotMatch(csv.toString(), /A09/);
    await label(page, 'Search applications').fill('');
    await button(page, 'Next').click();
    await exactText(page, 'Page 2 of 2').waitFor();
    await label(page, 'Sort by').selectOption('name');
    await label(page, 'Screening status').selectOption('submitted');
    await review(page, 'A02', 'Shortlist Candidate');
    await review(page, 'A09', 'Reject');
    await review(page, 'A10', 'Reject');
    record('C7: searchable and sortable pagination, filter persistence, CV, CSV and independent reviews.');

    await navigate(page, 'Continue to Interview Scheduling', 'Interview Scheduling');
    await label(page, 'Interview duration').selectOption('30');
    await button(page, 'Generate draft').click();
    await page.getByRole('row', { name: /^A01/ }).getByText('09:00–09:30').waitFor();
    await label(page, 'Interview duration').selectOption('20');
    await label(page, 'Window end').fill('09:20');
    await button(page, 'Regenerate schedule').click();
    await page.getByRole('row', { name: /^A02/ }).getByText('Unassigned', { exact: true }).waitFor();
    await label(page, 'Window end').fill('10:20');
    await button(page, 'Regenerate schedule').click();
    await exactText(page, 'Interview draft generated.').waitFor();
    await page.getByRole('row', { name: /^A02/ }).getByRole('button').click();
    await label(page, 'Assignment start').selectOption('10:00');
    await button(page, 'Apply assignment').click();
    await exactText(page, 'Unsaved changes').waitFor();
    await page.reload();
    await page.getByRole('row', { name: /^A02/ }).getByText('09:20–09:40').waitFor();
    await button(page, 'Approve & Confirm Schedule').click();
    await button(page, 'Confirm schedule').click();
    await page.getByText('Close applications before confirming.', { exact: false }).waitFor();
    await button(page, 'Close applications now').click();
    await exactText(page, 'Applications closed.').waitFor();
    const { page: blank, close: closeBlank } = await context();
    try {
      await signIn(blank, 'b', '/apply/comms', 'Apply for a position');
      await fillApplication(blank);
      // Student B already applied for both positions. The direct POST with an existing ID
      // exercises duplicate priority separately from the closed-window contract example.
      await exactText(blank, 'Applications are closed. You can still open an existing application from My applications.').waitFor();
    } finally { await closeBlank(); }
    await go(page, '/executive/schedule');
    await page.getByRole('row', { name: /^A02/ }).getByRole('button', { name: 'Edit', exact: true }).click();
    await label(page, 'Assignment start').selectOption('09:00');
    await label(page, 'Room').selectOption('r2');
    await button(page, 'Apply assignment').click();
    await page.getByRole('row', { name: /^A01/ }).getByText('Conflict', { exact: true }).waitFor();
    assert.match(await page.getByRole('row', { name: /^A01/ }).innerText(), /Conflict[\s\S]*A02/);
    assert.match(await page.getByRole('row', { name: /^A02/ }).innerText(), /Conflict[\s\S]*A01/);
    await collectHtml(page, 'schedule-conflict');
    await button(page, 'Save Changes').click();
    await exactText(page, 'Draft saved.').waitFor();
    await page.reload();
    await button(page, 'Approve & Confirm Schedule').click();
    await button(page, 'Confirm schedule').click();
    await page.getByText('Applications: A01, A02', { exact: false }).waitFor();
    await page.getByRole('row', { name: /^A02/ }).getByRole('button', { name: 'Resolve' }).click();
    await label(page, 'Assignment start').selectOption('09:20');
    await button(page, 'Apply assignment').click();
    await exactText(page, '09:20–09:40').waitFor();
    assert.match((await download(page, button(page, 'Export schedule CSV'), 'clubflow-schedule.csv')).toString(), /09:20/);
    await button(page, 'Confirm schedule').click();
    await exactText(page, 'Schedule confirmed.').waitFor();
    await page.reload();
    await button(page, 'Regenerate schedule').waitFor();
    assert.equal(await button(page, 'Regenerate schedule').isDisabled(), true);
    await go(page, '/executive/campaign');
    await button(page, 'Publish Campaign').waitFor();
    assert.equal(await button(page, 'Publish Campaign').isDisabled(), true);
    await go(page, '/executive/results');
    await button(page, 'Mark interviews complete').click();
    await exactText(page, 'Interviews complete').waitFor();
    record('C8–C9: open-window refusal, both conflict IDs, saved and exported draft, resolved conflict, confirmation and locks.');

    await signedOut(page);
    await signIn(page, 'content');
    await navigate(page, 'Assigned interviews', 'Assigned interviews');
    await link(page, 'Open interview · A01').waitFor();
    assert.equal(await link(page, 'Open interview · A02').count(), 0);
    await navigate(page, 'Open interview · A01', 'Assigned interview A01');
    await label(page, 'Interview rating').selectOption('5');
    await label(page, 'Assessment feedback').fill('Clear writing ideas.');
    await button(page, 'Submit assessment').click();
    await exactText(page, 'Assessment submitted.').waitFor();
    await page.reload();
    await exactText(page, 'Clear writing ideas.').waitFor();
    assert.equal(await button(page, 'Submit assessment').count(), 0);
    await go(page, '/interviewer/interviews/A02');
    await page.getByText('You do not have access to this application.', { exact: true }).waitFor();
    await signedOut(page);
    await signIn(page, 'comms');
    await navigate(page, 'Assigned interviews', 'Assigned interviews');
    await navigate(page, 'Open interview · A02', 'Assigned interview A02');
    await label(page, 'Interview rating').selectOption('2');
    await label(page, 'Assessment feedback').fill('Needs more practice.');
    await button(page, 'Submit assessment').click();
    await exactText(page, 'Assessment submitted.').waitFor();
    await signedOut(page);
    await signIn(page, 'exec');
    await navigate(page, 'Final results', 'Final Results');
    const a1 = page.locator('section.panel').filter({ has: page.getByRole('heading', { name: 'A01 · Content' }) });
    const a2 = page.locator('section.panel').filter({ has: page.getByRole('heading', { name: 'A02 · Communications' }) });
    await label(page, 'Decision for A01').selectOption('Pass');
    await a1.getByRole('button', { name: 'Save decision' }).click();
    await a1.getByText('Decision saved.', { exact: true }).waitFor();
    await a1.getByRole('button', { name: 'Publish result' }).click();
    await a1.getByText('Pass', { exact: true }).waitFor();
    assert.equal(await label(page, 'Decision for A02').inputValue(), '');
    await label(page, 'Decision for A02').selectOption('Fail');
    await a2.getByRole('button', { name: 'Save decision' }).click();
    await a2.getByText('Decision saved.', { exact: true }).waitFor();
    await a2.getByRole('button', { name: 'Publish result' }).click();
    await a2.getByText('Fail', { exact: true }).waitFor();
    await signedOut(page);
    await signIn(page, 'a');
    await navigate(page, 'My applications', 'My applications');
    await link(page, 'A01 · Content').waitFor();
    assert.match(await page.getByRole('row', { name: /^A01/ }).innerText(), /09:00[\s\S]*Pass/);
    assert.match(await page.getByRole('row', { name: /^A02/ }).innerText(), /09:20[\s\S]*Fail/);
    await navigate(page, 'Notifications', 'Notifications');
    await link(page, 'Content: Pass · A01').waitFor();
    await link(page, 'Communications: Fail · A02').waitFor();
    await collectHtml(page, 'notifications-published');
    record('C10–C11: both interviewer scopes, one assessment per interview, Pass and Fail and two applicant notifications.');
  } catch (error) {
    console.error('Walkthrough was at', page.url(), (await page.locator('main').innerText()).slice(0, 700));
    throw error;
  } finally { await close(); }
}

async function session() {
  const { page, close } = await context();
  try {
    await signIn(page, 'exec');
    const tab = await page.context().newPage();
    await go(tab, '/executive/review?application=A01');
    await heading(tab, 'Application Review').waitFor();
    for (const unknown of ['/no-such', '/a/b/c', '/#/nope']) {
      await tab.goto(origin + unknown);
      await heading(tab, 'Page not found').waitFor();
    }
    await go(tab, '/executive/setup');
    await signedOut(tab);
    await signIn(tab, 'content', '/interviewer/interviews/A01', 'Assigned interview A01');
    await exactText(tab, 'Interviews open to interviewers once the schedule is confirmed.').waitFor();
    record('A second tab stays signed in, unknown addresses show Not found, and an interview explains itself before C9.');
  } finally { await close(); }
}

async function closedApplication() {
  const stop = await startMock('normal');
  const { page, close } = await context();
  try {
    await signIn(page, 'exec');
    await go(page, '/executive/campaign');
    await button(page, 'Close applications').click();
    await button(page, 'Confirm closing').click();
    await exactText(page, 'Applications closed.').waitFor();
    await signedOut(page);
    await signIn(page, 'b', '/apply/comms', 'Apply for a position');
    await fillApplication(page);
    await button(page, 'Submit application').click();
    await exactText(page, 'Applications are closed.').waitFor();
    assert.equal(await label(page, 'Student ID').inputValue(), 'DEMO-B');
    assert.equal(await label(page, 'Motivation statement').inputValue(), 'I want to write about campus clubs.');
    assert.equal(await page.getByRole('checkbox', { name: '09:00' }).isChecked(), true);
    const files = await label(page, 'CV (PDF, up to 5 MB)').evaluate((field) => field.files.length);
    assert.equal(files, 1);
    record('C5 closed-window refusal retained the selected file, availability and student details.');
  } finally {
    await close();
    await stop();
  }
}

async function responsive() {
  for (const width of [360, 768, 1280]) {
    for (const [role, entries] of Object.entries(routes)) {
      const { page, close } = await context(width);
      try {
        if (role !== 'visitor') await signIn(page, role);
        for (const [route, title] of entries) {
          await go(page, route);
          await heading(page, title).waitFor();
          await page.getByRole('status', { name: '' }).filter({ hasText: 'Loading…' }).waitFor({ state: 'hidden' });
          await page.reload();
          await heading(page, title).waitFor();
          await exactText(page, 'Loading…').waitFor({ state: 'hidden' });
          const result = await page.evaluate(() => {
            const { clientWidth, scrollWidth } = document.documentElement;
            const visible = (element) => element.getBoundingClientRect().height > 0;
            const protrusions = [...document.querySelectorAll('body *')].filter((element) =>
              !element.closest('.table-wrap') && visible(element) && element.getBoundingClientRect().right > clientWidth + 1)
              .map((element) => element.tagName);
            const short = [...document.querySelectorAll('button, a, input:not([type=checkbox]), select')]
              .filter((element) => visible(element) && element.getBoundingClientRect().height < 43.9)
              .map((element) => element.textContent.trim());
            return { clientWidth, scrollWidth, protrusions, short, headings: document.querySelectorAll('h1').length,
              labels: [...document.querySelectorAll('input, select, textarea')].every((element) => element.labels?.length > 0) };
          });
          log.responsive.push({ role, route, width, ...result });
          assert.equal(result.clientWidth, width, route);
          assert.ok(result.scrollWidth <= width, JSON.stringify({ route, width, ...result }));
          assert.deepEqual(result.protrusions, [], route);
          if (width === 360) assert.deepEqual(result.short, [], route);
          assert.equal(result.headings, 1, route);
          assert.ok(result.labels, route);
          if (width === 1280) await collectHtml(page, route);
        }
      } finally { await close(); }
    }
  }
  record('All ' + log.responsive.length + ' direct route and reload combinations passed at 360, 768 and 1280 px.');
}

async function checkMode(mode) {
  const stop = await startMock(mode);
  const retained = [];
  log.modes[mode] = [];
  try {
    await Promise.all(Object.entries(dataRoutes).map(async ([role, entries]) => {
      const { page, close } = await context(768);
      retained.push(close);
      if (role !== 'visitor') await signIn(page, role);
      for (const [route] of entries) {
        await go(page, route);
        await page.reload();
        if (mode === 'slow') await exactText(page, 'Loading…').first().waitFor();
        await exactText(page, 'Loading…').first().waitFor({ state: 'hidden' });
        if (mode === 'error') await button(page, 'Retry').first().waitFor();
        if (mode === 'empty') {
          if (route === '/') await heading(page, 'Fall 2026 Recruitment').waitFor();
          const list = await page.locator('table tbody tr').count();
          assert.equal(list, 0, route);
          if (route.startsWith('/executive/review')) await exactText(page, 'No applications to review.').waitFor();
        }
        log.modes[mode].push(route);
      }
    }));
    if (mode === 'error') {
      const { page, close } = await context();
      retained.push(close);
      await signIn(page, 'a');
      await go(page, '/applicant/applications');
      await button(page, 'Retry').waitFor();
      let reloads = 0;
      page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) reloads++; });
      await stop();
      const restart = await startMock('normal');
      try {
        await button(page, 'Retry').click();
        await link(page, 'A01 · Content').waitFor();
        assert.equal(reloads, 0);
        log.modes.retry = 'Recovered in the same session with no navigation.';
      } finally { await restart(); }
    }
  } finally {
    await Promise.all(retained.map((close) => close()));
    if (mode !== 'error' || !log.modes.retry) await stop();
  }
}

const cleanup = [];
try {
  await mkdir('tmp/pa3-html', { recursive: true });
  cleanup.push(await startClient('preview', 4173));
  const dev = await startClient('dev', 5173);
  const initial = await startMock('normal');
  try {
    assert.equal((await fetch('http://localhost:5173/api/campaign')).status, 200);
    assert.equal((await fetch(apiOrigin + '/api/campaign')).status, 200);
  } finally { await dev(); }
  try { if (!env.PA3_SKIP_MATRIX) await responsive(); await session(); await walkthrough(); }
  finally { await initial(); }
  await closedApplication();
  if (!env.PA3_SKIP_MATRIX) for (const mode of ['slow', 'empty', 'error']) await checkMode(mode);
  const undocumented = apiCalls.filter(([method, route]) => !endpoints.some(([verb, matcher]) => verb === method && matcher.test(route)));
  assert.deepEqual([...new Set(undocumented.map((item) => item.join(' ')))], []);
  log.browserRequests = apiCalls.length;
  log.mockLogLines = mockLogs.filter((line) => /^(GET|POST|PATCH|PUT) \/api\//.test(line)).length;
  assert.deepEqual(log.pageErrors, []);
  assert.deepEqual(log.unexpectedRequests, []);
  if (!env.PA3_SKIP_MATRIX) record('Slow, empty and error screen checks passed. Retry recovered under the same session.');
} catch (error) {
  log.failure = error.stack;
  console.error(error);
  process.exitCode = 1;
} finally {
  await Promise.all(cleanup.map((stop) => stop()));
  await browser.close();
  const output = process.exitCode ? 'tmp/pa3-browser-failure.json' : (env.PA3_SKIP_MATRIX ? 'tmp/pa3-walkthrough.json' : 'checks/pa3/browser.json');
  await writeFile(output, JSON.stringify(log, null, 2) + '\n');
}
