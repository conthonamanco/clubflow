// Builds the Express app: shared middleware, the /api routes, the built client, then 404 and the error handler.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { serverRoot } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { requestLog } from './middleware/log.js';
import { rejectNullCharacters } from './middleware/text.js';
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
  app.use(rejectNullCharacters);
  app.use('/api', apiRouter);
  // The built front end (client/dist), on the same origin as /api, so no CORS is needed.
  const dist = path.join(serverRoot, '..', 'client', 'dist');
  if (existsSync(dist)) app.use(express.static(dist, { index: 'index.html' }));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
