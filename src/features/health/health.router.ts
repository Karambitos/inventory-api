import { sql } from 'drizzle-orm';
import { Router } from 'express';
import type { Db } from '../../db/client.js';

export function createHealthRouter(db: Db): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    try {
      db.get(sql`select 1`);
    } catch (error) {
      console.error('Health check: database is unavailable', error);
      res.status(503).json({ status: 'error' });
      return;
    }
    res.status(200).json({ status: 'ok' });
  });

  return router;
}
