import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import {
  drizzle,
  type BetterSQLite3Database,
} from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';

export type Db = BetterSQLite3Database<typeof schema> & {
  $client: Database.Database;
};

const IN_MEMORY = ':memory:';

export function createDb(url: string): Db {
  if (url !== IN_MEMORY) {
    mkdirSync(dirname(url), { recursive: true });
  }
  const client = new Database(url);
  return drizzle({ client, schema });
}

export function closeDb(db: Db): void {
  db.$client.close();
}
