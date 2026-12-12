import { loadEnv } from '../../src/config/env.js';

export const testEnv = loadEnv({
  NODE_ENV: 'test',
  PORT: '3001',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/lab6-test',
  FIREBASE_PROJECT_ID: 'test-project',
  FIREBASE_CLIENT_EMAIL: 'test@test-project.iam.gserviceaccount.com',
  FIREBASE_PRIVATE_KEY: 'test-private-key',
  R2_ACCOUNT_ID: 'test-account',
  R2_ACCESS_KEY_ID: 'test-access-key-id',
  R2_SECRET_ACCESS_KEY: 'test-secret-access-key',
  R2_BUCKET: 'test-bucket',
  CDN_BASE_URL: 'https://cdn.example.test',
});