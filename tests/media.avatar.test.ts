import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AUTH_HEADER, buildTestApp } from './helpers/buildApp.js';

const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_HEADER = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

function pngBytes(extra = 64) {
  return Buffer.concat([PNG_HEADER, Buffer.alloc(extra)]);
}

describe('POST /api/v2/media/avatar', () => {
  it('returns 401 without a bearer token', async () => {
    const { app } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .attach('file', pngBytes(), { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(401);
  });

  it('rejects a disallowed declared MIME type', async () => {
    const { app, storage } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .set(AUTH_HEADER)
      .attach('file', Buffer.from('GIF89a'), { filename: 'a.gif', contentType: 'image/gif' });
    expect(res.status).toBe(400);
    expect(storage.putObject).not.toHaveBeenCalled();
  });

  it('rejects an executable disguised as a PNG (bad magic bytes)', async () => {
    const { app, storage } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .set(AUTH_HEADER)
      .attach('file', Buffer.from('MZ\x90\x00 fake executable'), {
        filename: 'evil.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(400);
    expect(storage.putObject).not.toHaveBeenCalled();
  });

  it('rejects content whose signature differs from the declared type', async () => {
    const { app, storage } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .set(AUTH_HEADER)
      .attach('file', Buffer.concat([JPEG_HEADER, Buffer.alloc(64)]), {
        filename: 'a.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(400);
    expect(storage.putObject).not.toHaveBeenCalled();
  });

  it('rejects files larger than 5MB', async () => {
    const { app, storage } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .set(AUTH_HEADER)
      .attach('file', pngBytes(5 * 1024 * 1024), { filename: 'big.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
    expect(storage.putObject).not.toHaveBeenCalled();
  });

  it('rejects a request with no file', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/v2/media/avatar').set(AUTH_HEADER).field('x', '1');
    expect(res.status).toBe(400);
  });

  it('stores a valid PNG under the caller uid', async () => {
    const { app, storage } = buildTestApp();
    const res = await request(app)
      .post('/api/v2/media/avatar')
      .set(AUTH_HEADER)
      .attach('file', pngBytes(), { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.publicUrl).toContain('/avatars/user-1/');
    expect(storage.putObject).toHaveBeenCalledTimes(1);
    expect(storage.putObject.mock.calls[0]?.[2]).toBe('image/png');
  });
});