import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { HttpError } from '../lib/httpError.js';
import { isOwnedEvidenceUrl } from '../lib/mediaUrl.js';
import type { PostStore } from '../lib/postStore.js';
import { requireUser } from '../lib/requireUser.js';

export const createPostSchema = z.object({
  caption: z.string().trim().min(1).max(500),
  mediaUrl: z.string().url(),
});

interface PostsRouterDeps {
  auth: RequestHandler;
  postStore: PostStore;
  cdnBaseUrl: string;
}

export function createPostsRouter({ auth, postStore, cdnBaseUrl }: PostsRouterDeps) {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await postStore.listLatest(20));
  });

  router.post('/', auth, async (req, res) => {
    const user = requireUser(req);
    const { caption, mediaUrl } = createPostSchema.parse(req.body);

    if (!isOwnedEvidenceUrl(mediaUrl, user.uid, cdnBaseUrl)) {
      throw new HttpError(400, 'mediaUrl must point to your own uploaded evidence');
    }

    // authorUid and username come from the verified token, never from the body.
    const post = await postStore.create({
      authorUid: user.uid,
      username: user.name ?? user.email?.split('@')[0] ?? 'anonymous',
      caption,
      mediaUrl,
    });
    res.status(201).json(post);
  });

  return router;
}