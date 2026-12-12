import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createAuthMiddleware } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

const verifyToken = async (token: string) => {
  if (token !== 'valid-token') throw new Error('invalid token');
  return { uid: 'user-1' };
};

const app = express();
app.get('/protected', createAuthMiddleware(verifyToken), (req, res) => {
  res.json({ uid: req.user?.uid });
});
app.use(errorHandler);

describe('auth middleware', () => {
  it('returns 401 when the Authorization header is missing', async () => {
    const res = await request(app).get('/protected');
    expect(res.status).toBe(401);
  });

  it('returns 401 for a non-Bearer scheme', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Basic abc');
    expect(res.status).toBe(401);
  });

  it('returns 401 for an empty bearer token', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Bearer   ');
    expect(res.status).toBe(401);
  });

  it('returns 401 when the verifier rejects the token', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Bearer forged');
    expect(res.status).toBe(401);
  });

  it('passes through and sets req.user for a valid token', async () => {
    const res = await request(app).get('/protected').set('Authorization', 'Bearer valid-token');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ uid: 'user-1' });
  });
});