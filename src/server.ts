import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { closeDb, createDb } from './db/client.js';

const config = loadConfig();
const db = createDb(config.databaseUrl);
const app = createApp({ db });

const server = app.listen(config.port, (error) => {
  if (error) {
    closeDb(db);
    throw error;
  }
  console.log(`Server listening on port ${config.port}`);
});

function shutdown(): void {
  server.close(() => {
    closeDb(db);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
