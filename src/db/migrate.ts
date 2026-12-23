import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { loadConfig } from '../config.js';
import { closeDb, createDb, type Db } from './client.js';

export const MIGRATIONS_FOLDER = fileURLToPath(
  new URL('../../drizzle', import.meta.url),
);

/**
 * Applies pending migrations. Returns false when the project has no
 * migrations yet (drizzle-kit has not generated a journal).
 */
export function runMigrations(
  db: Db,
  migrationsFolder: string = MIGRATIONS_FOLDER,
): boolean {
  if (!existsSync(join(migrationsFolder, 'meta', '_journal.json'))) {
    return false;
  }
  migrate(db, { migrationsFolder });
  return true;
}

function main(): void {
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  try {
    const applied = runMigrations(db);
    console.log(applied ? 'Migrations applied' : 'No migrations to apply');
  } finally {
    closeDb(db);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
