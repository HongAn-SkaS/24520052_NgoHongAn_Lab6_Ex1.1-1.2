import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AUTH_HEADER, buildTestApp } from './helpers/buildApp.js';
import { testEnv } from './helpers/testEnv.js';

const FIVE_MB = 5 * 1024 * 1024;

describe('POST /api/v2/media/sign', () => {
  const { app } = buildTestApp();
  const validBody = { mimeType: 'image/png', size: 1024 };

  it('returns 401 without a bearer token', async () => {
    const res = await request(app).post('/api/v2/media/sign').send(validBody);
    expect(res.status).toBe(401);
  });

  it('returns 401 for an invalid token', async () => {
    const res = await request(app)
      .post('/api/v2/media/sign')
      .set('Authorization', 'Bearer forged')
      .send(validBody);
    expect(res.status).toBe(401);
  });

  it.each([
    ['disallowed MIME type', { mimeType: 'image/gif', size: 1024 }],
    ['executable MIME type', { mimeType: 'application/x-msdownload', size: 1024 }],
    ['oversized file', { mimeType: 'image/png', size: FIVE_MB + 1 }],
    ['zero size', { mimeType: 'image/png', size: 0 }],
    ['non-integer size', { mimeType: 'image/png', size: 10.5 }],
    ['missing fields', {}],
  ])('returns 400 for %s', async (_label, body) => {
    const res = await request(app).post('/api/v2/media/sign').set(AUTH_HEADER).send(body);
    expect(res.status).toBe(400);
  });

  it('returns 400 when the body is missing entirely', async () => {
    const res = await request(app).post('/api/v2/media/sign').set(AUTH_HEADER);
    expect(res.status).toBe(400);
  });

  it('accepts exactly 5MB', async () => {
    const res = await request(app)
      .post('/api/v2/media/sign')
      .set(AUTH_HEADER)
      .send({ mimeType: 'image/webp', size: FIVE_MB });
    expect(res.status).toBe(200);
  });

  it('issues a short-lived URL with Content-Type bound to the signature', async () => {
    const res = await request(app).post('/api/v2/media/sign').set(AUTH_HEADER).send(validBody);
    expect(res.status).toBe(200);

    const upload = new URL(res.body.uploadUrl);
    expect(Number(upload.searchParams.get('X-Amz-Expires'))).toBeLessThanOrEqual(300);
    expect(upload.searchParams.get('X-Amz-SignedHeaders')).toContain('content-type');
    expect(upload.hostname.endsWith('.r2.cloudflarestorage.com')).toBe(true);
    expect(upload.pathname).toContain('/evidence/user-1/');
    expect(upload.href).not.toContain(testEnv.R2_SECRET_ACCESS_KEY);
  });

  it('derives the object key from the verified uid, not from the body', async () => {
    const res = await request(app)
      .post('/api/v2/media/sign')
      .set(AUTH_HEADER)
      .send({ ...validBody, uid: 'attacker', key: '../../etc/passwd' });
    expect(res.status).toBe(200);
    expect(res.body.publicUrl).toMatch(
      /^https:\/\/cdn\.example\.test\/evidence\/user-1\/[0-9a-f-]+\.png$/,
    );
  });
});