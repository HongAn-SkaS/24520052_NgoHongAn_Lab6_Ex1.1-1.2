import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { isOwnedEvidenceUrl } from '../src/lib/mediaUrl.js';
import { AUTH_HEADER, buildTestApp } from './helpers/buildApp.js';

const CDN = 'https://cdn.example.test';
const ownUrl = `${CDN}/evidence/user-1/abc.png`;

describe('/api/v2/posts', () => {
  it('GET is public and returns the latest posts', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/v2/posts');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('POST returns 401 without a token', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/v2/posts').send({ caption: 'hi', mediaUrl: ownUrl });
    expect(res.status).toBe(401);
  });

  it.each([
    ['empty caption', { caption: '   ', mediaUrl: ownUrl }],
    ['caption too long', { caption: 'x'.repeat(501), mediaUrl: ownUrl }],
    ['invalid URL', { caption: 'hi', mediaUrl: 'not-a-url' }],
    ['foreign domain', { caption: 'hi', mediaUrl: 'https://evil.example/evidence/user-1/a.png' }],
    ['another user folder', { caption: 'hi', mediaUrl: `${CDN}/evidence/user-2/a.png` }],
    ['path traversal', { caption: 'hi', mediaUrl: `${CDN}/evidence/user-1/../user-2/a.png` }],
    ['encoded traversal', { caption: 'hi', mediaUrl: `${CDN}/evidence/user-1/%2e%2e/user-2/a.png` }],
  ])('POST returns 400 for %s', async (_label, body) => {
    const { app, postStore } = buildTestApp();
    const res = await request(app).post('/api/v2/posts').set(AUTH_HEADER).send(body);
    expect(res.status).toBe(400);
    expect(postStore.items).toHaveLength(0);
  });

  it('POST creates a post using identity from the token, not the body', async () => {
    const { app, postStore } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/posts')
      .set(AUTH_HEADER)
      .send({ caption: '  Evidence photo  ', mediaUrl: ownUrl, authorUid: 'attacker', username: 'mallory' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ authorUid: 'user-1', username: 'Alice', caption: 'Evidence photo' });
    expect(postStore.items).toHaveLength(1);

    const list = await request(app).get('/api/v2/posts');
    expect(list.body).toHaveLength(1);
  });
});

describe('isOwnedEvidenceUrl', () => {
  it('accepts only URLs inside the caller evidence folder', () => {
    expect(isOwnedEvidenceUrl(ownUrl, 'user-1', CDN)).toBe(true);
    expect(isOwnedEvidenceUrl(ownUrl, 'user-2', CDN)).toBe(false);
    expect(isOwnedEvidenceUrl('nonsense', 'user-1', CDN)).toBe(false);
  });
});