// Data access for the one campaign, its interview setup and the state flags every rule reads.
// Every value is a $n parameter; `db` is the pool or a transaction client.
import { pool } from './pool.js';

export const campaignId = 'fall26';

const stateColumns = 'SELECT c.id, c.name, c.club, c.description, c.instructions, c.opens_at, c.closes_at, c.draft, c.closed, c.duration, c.slots, c.clock, c.interviews_complete, s.status AS schedule_status FROM campaigns c LEFT JOIN schedules s ON s.campaign_id = c.id WHERE c.id = $1';

// The campaign row with `confirmed`, `accepting` and `now`. `lock` holds the row until the transaction ends,
// so two requests that change the state run one after the other.
export async function loadState(db = pool, { lock = false } = {}) {
  if (lock) await db.query('SELECT id FROM campaigns WHERE id = $1 FOR UPDATE', [campaignId]);
  const { rows } = await db.query(stateColumns, [campaignId]);
  const row = rows[0];
  if (!row) return null;
  const now = row.clock;
  return {
    row,
    now,
    closed: row.closed,
    confirmed: row.schedule_status === 'confirmed',
    hasSchedule: Boolean(row.schedule_status),
    interviewsComplete: row.interviews_complete,
    accepting: !row.closed && row.opens_at <= now && now < row.closes_at,
  };
}

export async function publishedCampaign(db, state) {
  const departments = await db.query('SELECT id, name FROM departments WHERE campaign_id = $1 ORDER BY sort', [campaignId]);
  const positions = await db.query('SELECT id, department_id, title, quota, description, requirements FROM positions WHERE campaign_id = $1 ORDER BY sort', [campaignId]);
  const { row } = state;
  return {
    id: row.id, name: row.name, club: row.club, description: row.description, opensAt: row.opens_at,
    closesAt: row.closes_at, instructions: row.instructions,
    departments: departments.rows.map(({ id, name }) => ({ id, name })),
    positions: positions.rows.map((position) => ({
      id: position.id, departmentId: position.department_id, title: position.title, quota: position.quota,
      description: position.description, requirements: position.requirements,
    })),
  };
}

// The draft as the contract orders its keys (jsonb does not keep the order it was given).
export function campaignView(value) {
  return {
    id: campaignId, name: value.name, club: value.club, description: value.description, opensAt: value.opensAt,
    closesAt: value.closesAt, instructions: value.instructions,
    departments: value.departments.map((department) => ({ id: department.id, name: department.name })),
    positions: value.positions.map((position) => ({
      id: position.id, departmentId: position.departmentId, title: position.title, quota: position.quota,
      description: position.description, requirements: position.requirements,
    })),
  };
}

export async function saveDraft(db, draft) {
  await db.query('UPDATE campaigns SET draft = $2 WHERE id = $1', [campaignId, JSON.stringify(draft)]);
}

export async function positionsWithApplications(db) {
  const { rows } = await db.query('SELECT DISTINCT position_id FROM applications WHERE campaign_id = $1', [campaignId]);
  return rows.map((row) => row.position_id);
}

// Replaces the published version with `draft`, which has passed every check.
export async function publish(db, draft) {
  await db.query('UPDATE campaigns SET name = $2, club = $3, description = $4, instructions = $5, opens_at = $6, closes_at = $7, draft = $8 WHERE id = $1',
    [campaignId, draft.name, draft.club, draft.description, draft.instructions, draft.opensAt, draft.closesAt, JSON.stringify(draft)]);
  const kept = draft.positions.map((position) => position.id);
  await db.query('DELETE FROM interviewer_positions WHERE campaign_id = $1 AND NOT (position_id = ANY($2))', [campaignId, kept]);
  await db.query('DELETE FROM positions WHERE campaign_id = $1', [campaignId]);
  await db.query('DELETE FROM departments WHERE campaign_id = $1', [campaignId]);
  for (const [sort, department] of draft.departments.entries()) {
    await db.query('INSERT INTO departments (campaign_id, id, name, sort) VALUES ($1, $2, $3, $4)',
      [campaignId, department.id, department.name, sort]);
  }
  for (const [sort, position] of draft.positions.entries()) {
    await db.query('INSERT INTO positions (campaign_id, id, department_id, title, quota, description, requirements, sort) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [campaignId, position.id, position.departmentId, position.title, position.quota, position.description, position.requirements, sort]);
  }
}

export async function loadSetup(db, state) {
  const people = await db.query('SELECT i.user_id, u.name, i.slots FROM interviewers i JOIN users u ON u.id = i.user_id ORDER BY i.sort', []);
  const links = await db.query('SELECT ip.user_id, ip.position_id FROM interviewer_positions ip JOIN positions p ON p.campaign_id = ip.campaign_id AND p.id = ip.position_id WHERE ip.campaign_id = $1 ORDER BY p.sort', [campaignId]);
  const rooms = await db.query('SELECT id, name, selected FROM rooms ORDER BY id', []);
  return {
    duration: state.row.duration,
    slots: state.row.slots,
    interviewers: people.rows.map((person) => ({
      id: person.user_id, name: person.name,
      positionIds: links.rows.filter((link) => link.user_id === person.user_id).map((link) => link.position_id),
      slots: person.slots,
    })),
    rooms: rooms.rows.map(({ id, name, selected }) => ({ id, name, selected })),
  };
}

export async function saveSetup(db, body) {
  await db.query('UPDATE campaigns SET duration = $2, slots = $3 WHERE id = $1', [campaignId, body.duration, [...body.slots].sort()]);
  for (const person of body.interviewers) {
    await db.query('UPDATE interviewers SET slots = $2 WHERE user_id = $1', [person.id, person.slots]);
    await db.query('DELETE FROM interviewer_positions WHERE user_id = $1 AND campaign_id = $2', [person.id, campaignId]);
    for (const positionId of person.positionIds) {
      await db.query('INSERT INTO interviewer_positions (user_id, campaign_id, position_id) VALUES ($1, $2, $3)',
        [person.id, campaignId, positionId]);
    }
  }
  await db.query('UPDATE rooms SET selected = (id = ANY($1))', [body.roomIds]);
}

// A draft schedule is removed when the interview length changes; it must be generated again.
export async function dropDraftSchedule(db) {
  await db.query('DELETE FROM schedule_rows WHERE application_id IN (SELECT id FROM applications WHERE campaign_id = $1)', [campaignId]);
  await db.query('DELETE FROM schedules WHERE campaign_id = $1 AND status = $2', [campaignId, 'draft']);
}
