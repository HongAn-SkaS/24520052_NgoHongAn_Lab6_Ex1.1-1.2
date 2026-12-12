import 'dotenv/config';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createFirebaseVerifier } from './lib/firebaseAdmin.js';
import { createR2Storage } from './lib/storage.js';

const env = loadEnv();

const app = createApp({
  env,
  verifyToken: createFirebaseVerifier(env),
  storage: createR2Storage(env),
});

app.listen(env.PORT, () => {
  console.info(`API listening on port ${env.PORT}`);
});