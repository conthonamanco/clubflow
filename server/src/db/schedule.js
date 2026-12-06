// Data access for the interview schedule. Row statuses are never stored: they are computed from the
// saved assignments, the shortlist and the setup each time (services/scheduling.js).
import { campaignId } from './campaign.js';

export async function loadSchedule(db) {
  const { rows } = await db.query('SELECT date, start_time, end_time, duration, status FROM schedules WHERE campaign_id = $1', [campaignId]);
  if (!rows[0]) return null;
  const saved = await db.query('SELECT r.application_id, r.start_time, r.interviewer_id, r.room_id FROM schedule_rows r JOIN applications a ON a.id = r.application_id WHERE a.campaign_id = $1 ORDER BY length(a.id), a.id', [campaignId]);
  const { date, start_time: start, end_time: end, duration, status } = rows[0];
  return {
    date, start, end, duration, status,
    rows: saved.rows.map((row) => ({
      applicationId: row.application_id, start: row.start_time, interviewerId: row.interviewer_id, roomId: row.room_id,
    })),
  };
}

// The applications in the shape the scheduling rules read.
export async function schedulingApplications(db) {
  const { rows } = await db.query('SELECT a.id, a.owner_id, a.name, a.position_id, p.title, a.slots, a.status FROM applications a JOIN positions p ON p.campaign_id = a.campaign_id AND p.id = a.position_id WHERE a.campaign_id = $1 ORDER BY length(a.id), a.id', [campaignId]);
  return rows.map((row) => ({
    id: row.id, ownerId: row.owner_id, name: row.name, positionId: row.position_id, position: row.title,
    slots: row.slots, status: row.status,
  }));
}

export async function saveSchedule(db, schedule) {
  await db.query('INSERT INTO schedules (campaign_id, date, start_time, end_time, duration, status) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (campaign_id) DO UPDATE SET date = $2, start_time = $3, end_time = $4, duration = $5, status = $6',
    [campaignId, schedule.date, schedule.start, schedule.end, schedule.duration, schedule.status]);
  await saveRows(db, schedule.rows);
}

export async function saveRows(db, rows) {
  await db.query('DELETE FROM schedule_rows WHERE application_id IN (SELECT id FROM applications WHERE campaign_id = $1)', [campaignId]);
  for (const row of rows) {
    await db.query('INSERT INTO schedule_rows (application_id, start_time, interviewer_id, room_id) VALUES ($1, $2, $3, $4)',
      [row.applicationId, row.start, row.interviewerId, row.roomId]);
  }
}

export async function setScheduleStatus(db, status) {
  await db.query('UPDATE schedules SET status = $2 WHERE campaign_id = $1', [campaignId, status]);
}

export async function setDuration(db, duration) {
  await db.query('UPDATE campaigns SET duration = $2 WHERE id = $1', [campaignId, duration]);
}

export async function closeApplications(db, now) {
  await db.query("UPDATE campaigns SET closed = true, closes_at = $2, draft = jsonb_set(draft, '{closesAt}', to_jsonb($2::text)) WHERE id = $1",
    [campaignId, now]);
}

// The interviews have taken place: assessments open, and the clock moves past the last interview.
export async function completeInterviews(db, clock) {
  await db.query('UPDATE campaigns SET interviews_complete = true, clock = $2 WHERE id = $1', [campaignId, clock]);
}
