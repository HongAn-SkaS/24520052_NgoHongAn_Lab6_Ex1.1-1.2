import { vi } from 'vitest';
import { createApp, type AppDeps } from '../../src/app.js';
import type { NewPost, PostRecord, PostStore } from '../../src/lib/postStore.js';
import { createR2Storage, type Storage } from '../../src/lib/storage.js';
import { testEnv } from './testEnv.js';

export const AUTH_HEADER = { Authorization: 'Bearer valid-token' } as const;

export const fakeVerifyToken: AppDeps['verifyToken'] = async (token) => {
  if (token !== 'valid-token') throw new Error('invalid token');
  return { uid: 'user-1', name: 'Alice', email: 'alice@example.test' };
};

export function createFakePostStore(): PostStore & { items: PostRecord[] } {
  const items: PostRecord[] = [];
  return {
    items,
    async create(input: NewPost) {
      const now = new Date().toISOString();
      const record: PostRecord = { _id: `post-${items.length + 1}`, ...input, createdAt: now, updatedAt: now };
      items.unshift(record);
      return record;
    },
    async listLatest(limit: number) {
      return items.slice(0, limit);
    },
  };
}

// Real presigner (signing is an offline computation) with a mocked putObject.
export function createTestStorage(): Storage & { putObject: ReturnType<typeof vi.fn> } {
  const real = createR2Storage(testEnv);
  return { ...real, putObject: vi.fn(async () => undefined) };
}

export function buildTestApp() {
  const storage = createTestStorage();
  const postStore = createFakePostStore();
  const app = createApp({ env: testEnv, verifyToken: fakeVerifyToken, storage, postStore });
  return { app, storage, postStore };
}