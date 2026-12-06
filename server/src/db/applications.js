// Data access for applications, with what each answer shows: the position title, the interview once
// the schedule is confirmed, and the assessment. Every value is a $n parameter.
import { pool } from './pool.js';
import { campaignId } from './campaign.js';

const listSql = 'SELECT a.id, a.position_id, p.title AS position, a.owner_id, a.student_id, a.name, a.email, a.statement, a.slots, a.cv_name, a.cv_file, a.submitted_at, a.status, a.note, a.decision, a.result, s.status AS schedule_status, s.date AS schedule_date, s.duration AS schedule_duration, r.start_time, r.interviewer_id, r.room_id, iu.name AS interviewer_name, rm.name AS room_name, asm.rating, asm.feedback FROM applications a JOIN positions p ON p.campaign_id = a.campaign_id AND p.id = a.position_id LEFT JOIN schedules s ON s.campaign_id = a.campaign_id LEFT JOIN schedule_rows r ON r.application_id = a.id LEFT JOIN users iu ON iu.id = r.interviewer_id LEFT JOIN rooms rm ON rm.id = r.room_id LEFT JOIN assessments asm ON asm.application_id = a.id WHERE a.campaign_id = $1 AND ($2::text IS NULL OR a.owner_id = $2) AND ($3::text IS NULL OR (s.status = $4 AND r.interviewer_id = $3)) ORDER BY length(a.id), a.id';

const oneSql = 'SELECT a.id, a.position_id, p.title AS position, a.owner_id, a.student_id, a.name, a.email, a.statement, a.slots, a.cv_name, a.cv_file, a.submitted_at, a.status, a.note, a.decision, a.result, s.status AS schedule_status, s.date AS schedule_date, s.duration AS schedule_duration, r.start_time, r.interviewer_id, r.room_id, iu.name AS interviewer_name, rm.name AS room_name, asm.rating, asm.feedback FROM applications a JOIN positions p ON p.campaign_id = a.campaign_id AND p.id = a.position_id LEFT JOIN schedules s ON s.campaign_id = a.campaign_id LEFT JOIN schedule_rows r ON r.application_id = a.id LEFT JOIN users iu ON iu.id = r.interviewer_id LEFT JOIN rooms rm ON rm.id = r.room_id LEFT JOIN assessments asm ON asm.application_id = a.id WHERE a.campaign_id = $1 AND a.id = $2';

// `ownerId` and `interviewerId` narrow the list; null means no filter. An Interviewer only gets
// applications assigned to them in a confirmed schedule.
export async function listApplications(db = pool, { ownerId = null, interviewerId = null } = {}) {
  const { rows } = await db.query(listSql, [campaignId, ownerId, interviewerId, 'confirmed']);
  return rows;
}

export async function getApplication(db, id) {
  const { rows } = await db.query(oneSql, [campaignId, id]);
  return rows[0] ?? null;
}

export async function findOwnApplication(db, ownerId, positionId) {
  const { rows } = await db.query('SELECT id FROM applications WHERE campaign_id = $1 AND owner_id = $2 AND position_id = $3',
    [campaignId, ownerId, positionId]);
  return rows[0]?.id ?? null;
}

export async function positionExists(db, positionId) {
  const { rows } = await db.query('SELECT 1 FROM positions WHERE campaign_id = $1 AND id = $2', [campaignId, positionId]);
  return rows.length > 0;
}

export async function nextApplicationId(db) {
  const { rows } = await db.query('SELECT nextval($1) AS n', ['application_number']);
  return 'A' + String(rows[0].n).padStart(2, '0');
}

export async function insertApplication(db, app) {
  await db.query('INSERT INTO applications (id, campaign_id, position_id, owner_id, student_id, name, email, statement, slots, cv_name, cv_file, submitted_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
    [app.id, campaignId, app.positionId, app.ownerId, app.studentId, app.name, app.email, app.statement, app.slots,
      app.cvName, app.cvFile, app.submittedAt]);
}

// One application only: the id in the WHERE clause comes from the path.
export async function reviewApplication(db, id, status, note) {
  await db.query('UPDATE applications SET status = COALESCE($3, status), note = $4 WHERE campaign_id = $1 AND id = $2',
    [campaignId, id, status, note]);
}

export async function insertAssessment(db, id, interviewerId, rating, feedback) {
  await db.query('INSERT INTO assessments (application_id, interviewer_id, rating, feedback) VALUES ($1, $2, $3, $4)',
    [id, interviewerId, rating, feedback]);
}

export async function saveDecision(db, id, decision) {
  await db.query('UPDATE applications SET decision = $3 WHERE campaign_id = $1 AND id = $2', [campaignId, id, decision]);
}

// Publishes the saved decision of one application and tells its owner.
export async function publishResult(db, row) {
  await db.query('UPDATE applications SET result = decision WHERE campaign_id = $1 AND id = $2', [campaignId, row.id]);
  await db.query('INSERT INTO notifications (id, application_id, user_id, result, message) VALUES ($1, $2, $3, $4, $5)',
    ['N-' + row.id, row.id, row.owner_id, row.decision, row.position + ': ' + row.decision]);
}

export async function notificationsFor(db, userId) {
  const { rows } = await db.query('SELECT id, application_id, result, message FROM notifications WHERE user_id = $1 ORDER BY length(id), id', [userId]);
  return rows.map((row) => ({ id: row.id, applicationId: row.application_id, result: row.result, message: row.message }));
}
