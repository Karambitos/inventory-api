import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeDb } from '../../db/client.js';
import { createTestApp, type TestApp } from '../../test/create-test-app.js';

describe('GET /health', () => {
  let testApp: TestApp;

  beforeEach(() => {
    testApp = createTestApp();
  });

  afterEach(() => {
    testApp.close();
    vi.restoreAllMocks();
  });

  it('responds 200 with status ok when the database is reachable', async () => {
    const response = await request(testApp.app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('responds 503 with status error when the database is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    closeDb(testApp.db);

    const response = await request(testApp.app).get('/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'error' });
  });
});
