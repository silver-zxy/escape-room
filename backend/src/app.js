import express from 'express';
import { fileURLToPath } from 'node:url';
import routes from './routes.js';
import { notFound, errorHandler } from './middleware/errors.js';

const DIST = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

/**
 * Baut die Express-App: API unter /api, sonst das gebaute Frontend.
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: '20kb' }));

  app.use('/api', routes);
  app.use('/api', notFound);

  app.use(express.static(DIST));
  app.get('/{*pfad}', (_req, res) => res.sendFile('index.html', { root: DIST }));

  app.use(errorHandler);
  return app;
}
