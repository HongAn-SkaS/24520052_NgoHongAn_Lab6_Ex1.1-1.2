import express from 'express';
import type { Env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export interface AppDeps {
  env: Env;
}

export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Routes added in later steps are mounted above this line.
  void deps;
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}