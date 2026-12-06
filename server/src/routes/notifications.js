// GET /api/notifications (docs/api/06-results.md): the signed-in Applicant's own results.
import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { pool } from '../db/pool.js';
import { notificationsFor } from '../db/applications.js';

export const notificationsRouter = Router();

notificationsRouter.get('/', requireRole('applicant'), async (req, res) => {
  res.json({ notifications: await notificationsFor(pool, req.user.id) });
});
