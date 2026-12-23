import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

describe('loadConfig', () => {
  it('uses defaults when variables are not set', () => {
    expect(loadConfig({})).toEqual({
      port: 3000,
      databaseUrl: './data/inventory.db',
    });
  });

  it('reads PORT and DATABASE_URL', () => {
    expect(loadConfig({ PORT: '8080', DATABASE_URL: './tmp/test.db' })).toEqual(
      { port: 8080, databaseUrl: './tmp/test.db' },
    );
  });

  it.each(['abc', '-1', '65536', '3000.5'])(
    'rejects invalid PORT %s',
    (port) => {
      expect(() => loadConfig({ PORT: port })).toThrow(/Invalid PORT/);
    },
  );
});
