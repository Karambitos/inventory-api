import express, { type Express } from 'express';
import type { Db } from './db/client.js';
import { createHealthRouter } from './features/health/health.router.js';
import { errorHandler, notFoundHandler } from './http/errors.js';

export interface AppDeps {
  db: Db;
}

export function createApp({ db }: AppDeps): Express {
  const app = express();

  app.use('/health', createHealthRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
