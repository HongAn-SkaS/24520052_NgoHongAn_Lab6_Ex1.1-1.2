import express from 'express';
import type { Env } from './config/env.js';
import type { PostStore } from './lib/postStore.js';
import type { Storage } from './lib/storage.js';
import { createAuthMiddleware, type TokenVerifier } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAvatarRouter } from './routes/avatar.js';
import { createPostsRouter } from './routes/posts.js';
import { createSignRouter } from './routes/sign.js';

export interface AppDeps {
  env: Env;
  verifyToken: TokenVerifier;
  storage: Storage;
  postStore: PostStore;
}

export function createApp({ env, verifyToken, storage, postStore }: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  const auth = createAuthMiddleware(verifyToken);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/v2/media', createSignRouter({ auth, storage }));
  app.use('/api/v2/media', createAvatarRouter({ auth, storage }));
  app.use('/api/v2/posts', createPostsRouter({ auth, postStore, cdnBaseUrl: env.CDN_BASE_URL }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}