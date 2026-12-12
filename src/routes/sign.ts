import { randomUUID } from 'node:crypto';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES, MIME_EXTENSIONS } from '../lib/media.js';
import { requireUser } from '../lib/requireUser.js';
import { PRESIGN_TTL_SECONDS, type Storage } from '../lib/storage.js';

export const signRequestSchema = z.object({
  mimeType: z.enum(ALLOWED_MIME_TYPES),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});

interface SignRouterDeps {
  auth: RequestHandler;
  storage: Storage;
}

export function createSignRouter({ auth, storage }: SignRouterDeps) {
  const router = Router();

  router.post('/sign', auth, async (req, res) => {
    const user = requireUser(req);
    const { mimeType } = signRequestSchema.parse(req.body);

    // The key is derived from the authenticated uid, never from client input.
    const key = `evidence/${user.uid}/${randomUUID()}.${MIME_EXTENSIONS[mimeType]}`;
    const uploadUrl = await storage.createUploadUrl(key, mimeType);

    res.json({
      uploadUrl,
      publicUrl: storage.publicUrl(key),
      expiresInSeconds: PRESIGN_TTL_SECONDS,
    });
  });

  return router;
}