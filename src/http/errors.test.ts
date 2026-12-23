import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, type TestApp } from '../test/create-test-app.js';
import { errorHandler, notFoundHandler } from './errors.js';

describe('notFoundHandler', () => {
  let testApp: TestApp;

  afterEach(() => {
    testApp.close();
  });

  it('responds 404 with a JSON error for an unknown route', async () => {
    testApp = createTestApp();

    const response = await request(testApp.app).get('/no-such-route');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not Found' });
  });
});

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('responds 500 with a generic JSON error and no stack trace', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = express();
    app.get('/boom', () => {
      throw new Error('secret internal detail');
    });
    app.use(notFoundHandler);
    app.use(errorHandler);

    const response = await request(app).get('/boom');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal Server Error' });
    expect(response.text).not.toContain('secret internal detail');
  });
});
