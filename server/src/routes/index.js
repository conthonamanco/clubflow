// Every /api route. The protected areas check the token before anything else (401 first).
import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authRouter } from './auth.js';
import { campaignRouter, setupRouter } from './campaign.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use(['/campaign/draft', '/campaign/publish', '/campaign/close', '/setup', '/applications', '/schedule',
  '/notifications'], authenticate);
apiRouter.use('/campaign', campaignRouter);
apiRouter.use('/setup', setupRouter);
