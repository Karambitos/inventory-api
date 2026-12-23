export interface Config {
  port: number;
  databaseUrl: string;
}

const DEFAULT_PORT = 3000;
const DEFAULT_DATABASE_URL = './data/inventory.db';

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: parsePort(env.PORT),
    databaseUrl: env.DATABASE_URL || DEFAULT_DATABASE_URL,
  };
}

function parsePort(value: string | undefined): number {
  if (value === undefined || value === '') {
    return DEFAULT_PORT;
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(
      `Invalid PORT "${value}": expected an integer from 0 to 65535`,
    );
  }
  return port;
}
