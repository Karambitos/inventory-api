import type { Express } from 'express';
import { createApp } from '../app.js';
import { closeDb, createDb, type Db } from '../db/client.js';
import { runMigrations } from '../db/migrate.js';

export interface TestApp {
  app: Express;
  db: Db;
  close: () => void;
}

/** Builds the app on a fresh, migrated in-memory database. */
export function createTestApp(): TestApp {
  const db = createDb(':memory:');
  runMigrations(db);
  return {
    app: createApp({ db }),
    db,
    close: () => {
      if (db.$client.open) {
        closeDb(db);
      }
    },
  };
}
