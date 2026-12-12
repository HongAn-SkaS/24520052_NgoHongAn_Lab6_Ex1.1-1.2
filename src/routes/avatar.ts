import { randomUUID } from 'node:crypto';
import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { HttpError } from '../lib/httpError.js';
import { detectImageMime } from '../lib/magicBytes.js';
import { MAX_UPLOAD_BYTES, MIME_EXTENSIONS, isAllowedMime } from '../lib/media.js';
import { requireUser } from '../lib/requireUser.js';
import type { Storage } from '../lib/storage.js';

// Memory storage + hard limits. The filter MUST stay synchronous: asynchronous
// fileFilter callbacks were behind multer advisories fixed in 2.3.0 and 2.5.0.
// fileFilter only sees metadata (no bytes), so it checks the declared MIME type;
// the real signature check happens in the handler once the buffer is in memory.
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (isAllowedMime(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new HttpError(400, 'Unsupported file type'));
    }
  },
});

interface AvatarRouterDeps {
  auth: RequestHandler;
  storage: Storage;
}

export function createAvatarRouter({ auth, storage }: AvatarRouterDeps) {
  const router = Router();

  // Auth runs before multer so anonymous requests never get their body parsed.
  router.post('/avatar', auth, avatarUpload.single('file'), async (req, res) => {
    const user = requireUser(req);
    const file = req.file;
    if (!file) {
      throw new HttpError(400, 'Missing file');
    }

    const detected = detectImageMime(file.buffer);
    if (!detected || detected !== file.mimetype) {
      throw new HttpError(400, 'File content does not match an allowed image type');
    }

    const key = `avatars/${user.uid}/${randomUUID()}.${MIME_EXTENSIONS[detected]}`;
    await storage.putObject(key, file.buffer, detected);

    res.status(201).json({ publicUrl: storage.publicUrl(key) });
  });

  return router;
}