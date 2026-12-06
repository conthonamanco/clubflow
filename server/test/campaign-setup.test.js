import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const campaignBody = () => ({
  name: 'Fall 2026 Recruitment', club: 'Student Activities Board',
  description: 'Join the team behind campus events and stories.',
  opensAt: '2026-11-16T09:00', closesAt: '2026-11-23T17:00',
  instructions: 'Choose a position, upload your CV and share your availability.',
  departments: [{ id: 'media', name: 'Media & Outreach' }, { id: 'creative', name: 'Creative Studio' }],
  positions: [
    { id: 'content', departmentId: 'media', title: 'Content', quota: 3, description: 'Write stories for the campus community.', requirements: 'A writing sample.' },
    { id: 'comms', departmentId: 'media', title: 'Communications', quota: 2, description: 'Coordinate campaign announcements.', requirements: 'Clear written communication.' },
    { id: 'design', departmentId: 'creative', title: 'Design', quota: 1, description: 'Prepare posters and social media visuals.', requirements: 'Two or three sample designs.' },
  ],
});

const setupBody = () => ({
  duration: 20, slots: ['09:00', '09:20', '09:40', '10:00'],
  interviewers: [
    { id: 'u-content', positionIds: ['content'], slots: ['09:00', '09:20', '09:40', '10:00'] },
    { id: 'u-comms', positionIds: ['comms', 'design'], slots: ['09:00', '09:20', '09:40', '10:00'] },
  ],
  roomIds: ['r1', 'r2'],
});

test('R1 publish with an empty name, closing before opening and a quota of 0 answers 400 per field and changes nothing', async () => {
  const published = await api.call('GET', '/api/campaign');
  const draft = await api.call('GET', '/api/campaign/draft', { as: 'exec' });
  const body = campaignBody();
  body.name = '';
  body.closesAt = '2026-11-14T17:00';
  body.positions[1].quota = 0;
  const refused = await api.call('POST', '/api/campaign/publish', { as: 'exec', body });
  assert.equal(refused.status, 400);
  assert.equal(refused.json.error.code, 'validation');
  assert.deepEqual(refused.json.error.fields, {
    name: 'Required.', closesAt: 'Closing must be after opening.', 'positions.1.quota': 'Enter a whole number from 1 to 1000.',
  });
  assert.deepEqual((await api.call('GET', '/api/campaign')).json, published.json);
  assert.deepEqual((await api.call('GET', '/api/campaign/draft', { as: 'exec' })).json, draft.json);

  const fixed = campaignBody();
  fixed.name = 'Fall 2026 Recruitment, round 2';
  const ok = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: fixed });
  assert.equal(ok.status, 200);
  assert.equal((await api.call('GET', '/api/campaign')).json.campaign.name, 'Fall 2026 Recruitment, round 2');
});

test('R1 publish refuses a window already past, a position without a department and empty lists, each on its own field', async () => {
  const past = { ...campaignBody(), opensAt: '2026-11-02T09:00', closesAt: '2026-11-09T17:00' };
  const answer = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: past });
  assert.equal(answer.status, 400);
  assert.deepEqual(answer.json.error.fields, { closesAt: 'Closing must be later than the current time, 2026-11-18 09:00.' });

  const orphan = campaignBody();
  orphan.positions[2].departmentId = 'nowhere';
  const noDepartment = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: orphan });
  assert.equal(noDepartment.status, 400);
  assert.deepEqual(Object.keys(noDepartment.json.error.fields), ['positions.2.departmentId']);

  const empty = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: { ...campaignBody(), departments: [], positions: [] } });
  assert.equal(empty.status, 400);
  assert.deepEqual(Object.keys(empty.json.error.fields).sort(), ['departments', 'positions']);

  const nothing = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: {} });
  assert.equal(nothing.status, 400);
  for (const key of ['name', 'club', 'description', 'instructions', 'opensAt', 'closesAt', 'departments', 'positions']) {
    assert.ok(nothing.json.error.fields[key], key + ' has a message');
  }
  assert.equal((await api.call('GET', '/api/campaign')).json.campaign.positions.length, 3);
});

test('R1 publish refuses to remove a position that has applications, and allows removing one that has none', async () => {
  const withoutComms = campaignBody();
  withoutComms.positions.splice(1, 1);
  const refused = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: withoutComms });
  assert.equal(refused.status, 400);
  assert.deepEqual(refused.json.error.fields, { positions: 'Keep positions that already have applications.' });
  assert.ok((await api.call('GET', '/api/campaign')).json.campaign.positions.some((position) => position.id === 'comms'));

  // Every seeded position has applications, so a fourth one (no applications) is published, used, then removed.
  const withVideo = campaignBody();
  withVideo.positions.push({ id: 'video', departmentId: 'creative', title: 'Video', quota: 1, description: 'Film club events.', requirements: 'A short clip.' });
  assert.equal((await api.call('POST', '/api/campaign/publish', { as: 'exec', body: withVideo })).status, 200);
  const linked = setupBody();
  linked.interviewers[1].positionIds = ['comms', 'design', 'video'];
  assert.equal((await api.call('PUT', '/api/setup', { as: 'exec', body: linked })).status, 200);
  const { rows } = await api.db.query('SELECT count(*)::int AS n FROM applications WHERE position_id = $1', ['video']);
  assert.equal(rows[0].n, 0);
  const ok = await api.call('POST', '/api/campaign/publish', { as: 'exec', body: campaignBody() });
  assert.equal(ok.status, 200);
  assert.deepEqual((await api.call('GET', '/api/campaign')).json.campaign.positions.map((position) => position.id), ['content', 'comms', 'design']);
  const setup = await api.call('GET', '/api/setup', { as: 'exec' });
  assert.deepEqual(setup.json.setup.interviewers.find((person) => person.id === 'u-comms').positionIds, ['comms', 'design']);
  assert.equal((await api.call('PUT', '/api/setup', { as: 'exec', body: setupBody() })).status, 200);
});

test('Save as Draft keeps blanks, leaves the published campaign alone and survives a new request', async () => {
  const before = (await api.call('GET', '/api/campaign')).json;
  const body = { ...campaignBody(), name: 'Spring draft', club: '', opensAt: '', departments: [], positions: [] };
  const saved = await api.call('PUT', '/api/campaign/draft', { as: 'exec', body });
  assert.equal(saved.status, 200);
  assert.equal(saved.json.campaign.name, 'Spring draft');
  assert.equal(saved.json.campaign.id, 'fall26');
  assert.deepEqual(Object.keys(saved.json).sort(), ['accepting', 'campaign', 'confirmed', 'now']);
  assert.equal(saved.json.now, '2026-11-18T09:00');
  const draft = await api.call('GET', '/api/campaign/draft', { as: 'exec' });
  assert.equal(draft.json.campaign.name, 'Spring draft');
  assert.deepEqual(draft.json.campaign.positions, []);
  assert.deepEqual((await api.call('GET', '/api/campaign')).json, before);
  const quota = { ...campaignBody(), positions: [{ ...campaignBody().positions[0], quota: null, departmentId: '' }] };
  assert.equal((await api.call('PUT', '/api/campaign/draft', { as: 'exec', body: quota })).status, 200);
  assert.equal((await api.call('PUT', '/api/campaign/draft', { as: 'exec', body: campaignBody() })).status, 200);
});

test('Save as Draft answers 400 per field for a wrong type, an over-long value and a repeated row id', async () => {
  const wrongType = await api.call('PUT', '/api/campaign/draft', { as: 'exec', body: { ...campaignBody(), name: 7 } });
  assert.equal(wrongType.status, 400);
  assert.deepEqual(wrongType.json.error.fields, { name: 'Enter text up to 120 characters.' });
  const body = campaignBody();
  body.description = 'x'.repeat(4001);
  body.positions[1].id = 'content';
  body.opensAt = '2026-02-30T09:00';
  const many = await api.call('PUT', '/api/campaign/draft', { as: 'exec', body });
  assert.equal(many.status, 400);
  assert.deepEqual(Object.keys(many.json.error.fields).sort(), ['description', 'opensAt', 'positions.1.id']);
  const list = await api.call('PUT', '/api/campaign/draft', { as: 'exec', body: [] });
  assert.equal(list.status, 400);
  assert.equal(list.json.error.code, 'bad_body');
  assert.equal((await api.call('GET', '/api/campaign/draft', { as: 'exec' })).json.campaign.name, 'Fall 2026 Recruitment');
});

test('The public campaign needs no token and ignores a broken one; the draft endpoints are for the Executive only', async () => {
  const open = await api.call('GET', '/api/campaign', { token: 'not-a-token' });
  assert.equal(open.status, 200);
  assert.equal(open.json.accepting, true);
  assert.deepEqual(Object.keys(open.json).sort(), ['accepting', 'campaign']);
  for (const as of ['studentA', 'int-content']) {
    for (const [method, path] of [['GET', '/api/campaign/draft'], ['PUT', '/api/campaign/draft'], ['POST', '/api/campaign/publish'],
      ['PUT', '/api/setup'], ['POST', '/api/campaign/close']]) {
      const answer = await api.call(method, path, { as, body: method === 'GET' ? undefined : campaignBody() });
      assert.equal(answer.status, 403, as + ' ' + method + ' ' + path);
      assert.equal(answer.json.error.code, 'forbidden');
    }
  }
  assert.equal((await api.call('GET', '/api/campaign/draft', { as: 'exec' })).status, 200);
});

test('GET /api/setup gives the Executive everything, an Applicant only the slots, and an Interviewer 403', async () => {
  const exec = await api.call('GET', '/api/setup', { as: 'exec' });
  assert.equal(exec.status, 200);
  assert.deepEqual(exec.json, {
    setup: {
      duration: 20, slots: ['09:00', '09:20', '09:40', '10:00'],
      interviewers: [
        { id: 'u-content', name: 'Mai An', positionIds: ['content'], slots: ['09:00', '09:20', '09:40', '10:00'] },
        { id: 'u-comms', name: 'Lan Chi', positionIds: ['comms', 'design'], slots: ['09:00', '09:20', '09:40', '10:00'] },
      ],
      rooms: [{ id: 'r1', name: 'Room 201', selected: true }, { id: 'r2', name: 'Room 202', selected: true }],
    },
    confirmed: false,
  });
  const student = await api.call('GET', '/api/setup', { as: 'studentB' });
  assert.equal(student.status, 200);
  assert.deepEqual(student.json.setup, { duration: 20, slots: ['09:00', '09:20', '09:40', '10:00'], interviewers: [], rooms: [] });
  const interviewer = await api.call('GET', '/api/setup', { as: 'int-comms' });
  assert.equal(interviewer.status, 403);
});

test('PUT /api/setup answers 400 per field and saves a valid setup', async () => {
  const bad = { ...setupBody(), duration: 25, roomIds: [] };
  bad.interviewers[0].slots = ['11:00'];
  const refused = await api.call('PUT', '/api/setup', { as: 'exec', body: bad });
  assert.equal(refused.status, 400);
  assert.deepEqual(refused.json.error.fields, {
    duration: 'Choose 15, 20 or 30 minutes.', roomIds: 'Select at least one room.', 'interviewers.0.slots': 'Choose times from the club slots.',
  });
  const unknown = await api.call('PUT', '/api/setup', { as: 'exec', body: { ...setupBody(), roomIds: ['r9'], slots: ['9:00'] } });
  assert.equal(unknown.status, 400);
  assert.ok(unknown.json.error.fields.roomIds && unknown.json.error.fields.slots);
  const missing = await api.call('PUT', '/api/setup', { as: 'exec', body: { ...setupBody(), interviewers: setupBody().interviewers.slice(1) } });
  assert.deepEqual(missing.json.error.fields, { interviewers: 'Include each interviewer once.' });
  assert.equal((await api.call('GET', '/api/setup', { as: 'exec' })).json.setup.duration, 20);

  const body = { ...setupBody(), duration: 30, slots: ['10:00', '09:00', '09:30'], roomIds: ['r2'] };
  body.interviewers = [
    { id: 'u-comms', positionIds: ['design'], slots: ['09:30'] },
    { id: 'u-content', positionIds: ['content', 'comms'], slots: ['09:00', '10:00'] },
  ];
  const saved = await api.call('PUT', '/api/setup', { as: 'exec', body });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.json.setup, {
    duration: 30, slots: ['09:00', '09:30', '10:00'],
    interviewers: [
      { id: 'u-content', name: 'Mai An', positionIds: ['content', 'comms'], slots: ['09:00', '10:00'] },
      { id: 'u-comms', name: 'Lan Chi', positionIds: ['design'], slots: ['09:30'] },
    ],
    rooms: [{ id: 'r1', name: 'Room 201', selected: false }, { id: 'r2', name: 'Room 202', selected: true }],
  });
  assert.deepEqual((await api.call('GET', '/api/setup', { as: 'exec' })).json.setup, saved.json.setup);
  assert.equal((await api.call('PUT', '/api/setup', { as: 'exec', body: setupBody() })).status, 200);
});
