// 'npm run seed': recreates the schema and loads the brief's example. Running it again gives the same state.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { config, serverRoot } from '../config.js';
import { pool, transaction } from './pool.js';

const campaignId = 'fall26';
// Names the server gives stored CVs: seed files and random ids. Only these are removed by a new seed.
export const storedName = /^(seed-A\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.pdf$/;

export async function runSeed() {
  const schema = await readFile(path.join(serverRoot, 'db', 'schema.sql'), 'utf8');
  const data = JSON.parse(await readFile(path.join(serverRoot, 'db', 'seed.json'), 'utf8'));
  const sample = await readFile(path.join(serverRoot, 'db', 'sample-cv.pdf'));
  const hashes = await Promise.all(data.users.map((user) => (user.password ? bcrypt.hash(user.password, 10) : '!')));
  const { campaign, setup } = data;

  await transaction(async (db) => {
    await db.query(schema);
    for (const [index, user] of data.users.entries()) {
      await db.query('INSERT INTO users (id, email, name, role, password_hash) VALUES ($1, $2, $3, $4, $5)',
        [user.id, user.email, user.name, user.role, hashes[index]]);
    }
    await db.query('INSERT INTO campaigns (id, name, club, description, instructions, opens_at, closes_at, draft, duration, slots, clock) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)',
      [campaignId, campaign.name, campaign.club, campaign.description, campaign.instructions, campaign.opensAt,
        campaign.closesAt, JSON.stringify({ ...campaign, id: campaignId }), setup.duration, setup.slots, config.appNow]);
    for (const [sort, department] of campaign.departments.entries()) {
      await db.query('INSERT INTO departments (campaign_id, id, name, sort) VALUES ($1, $2, $3, $4)',
        [campaignId, department.id, department.name, sort]);
    }
    for (const [sort, position] of campaign.positions.entries()) {
      await db.query('INSERT INTO positions (campaign_id, id, department_id, title, quota, description, requirements, sort) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)', [campaignId, position.id, position.departmentId, position.title,
        position.quota, position.description, position.requirements, sort]);
    }
    for (const [sort, person] of setup.interviewers.entries()) {
      await db.query('INSERT INTO interviewers (user_id, slots, sort) VALUES ($1, $2, $3)', [person.id, person.slots, sort]);
      for (const positionId of person.positionIds) {
        await db.query('INSERT INTO interviewer_positions (user_id, campaign_id, position_id) VALUES ($1, $2, $3)',
          [person.id, campaignId, positionId]);
      }
    }
    for (const room of setup.rooms) {
      await db.query('INSERT INTO rooms (id, name, selected) VALUES ($1, $2, $3)', [room.id, room.name, room.selected]);
    }
    for (const app of data.applications) {
      await db.query('INSERT INTO applications (id, campaign_id, position_id, owner_id, student_id, name, email, statement, slots, cv_name, cv_file, submitted_at, status, note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)',
        [app.id, campaignId, app.positionId, app.ownerId, app.studentId, app.name, app.email, app.statement, app.slots,
          app.cvName, 'seed-' + app.id + '.pdf', app.submittedAt, app.status, app.note]);
    }
    await db.query('SELECT setval($1, $2)', ['application_number', data.applications.length]);
  });

  await mkdir(config.uploadDir, { recursive: true });
  for (const name of await readdir(config.uploadDir)) {
    if (storedName.test(name)) await rm(path.join(config.uploadDir, name));
  }
  for (const app of data.applications) await writeFile(path.join(config.uploadDir, 'seed-' + app.id + '.pdf'), sample);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await runSeed();
    console.log('ClubFlow seed loaded.');
  } catch (error) {
    console.error('ClubFlow seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
