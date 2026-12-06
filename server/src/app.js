// Builds the Express app: shared middleware, the /api routes, then 404 and the error handler.
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { requestLog } from './middleware/log.js';
import { apiRouter } from './routes/index.js';

export function createApp({ log = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (log) app.use(requestLog);
  // No CORS middleware: the front end reaches the API through the Vite proxy, on its own origin.
  app.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
