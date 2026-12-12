import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createFirebaseVerifier } from './lib/firebaseAdmin.js';
import { createMongoPostStore } from './lib/postStore.js';
import { createR2Storage } from './lib/storage.js';

const env = loadEnv();

async function main(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);

  const app = createApp({
    env,
    verifyToken: createFirebaseVerifier(env),
    storage: createR2Storage(env),
    postStore: createMongoPostStore(),
  });

  app.listen(env.PORT, () => {
    console.info(`API listening on port ${env.PORT}`);
  });
}

main().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exitCode = 1;
});