import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env.js';
import { buildTestApp } from './helpers/buildApp.js';

describe('app foundation', () => {
  const { app } = buildTestApp();

  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{ not json');
    expect(res.status).toBe(400);
  });
});

describe('loadEnv', () => {
  it('lists missing keys without leaking values', () => {
    expect(() => loadEnv({})).toThrow(/MONGODB_URI/);
  });
});