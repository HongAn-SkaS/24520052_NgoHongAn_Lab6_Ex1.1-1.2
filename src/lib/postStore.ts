import { Post } from '../models/Post.js';

export interface NewPost {
  authorUid: string;
  username: string;
  caption: string;
  mediaUrl: string;
}

export interface PostRecord extends NewPost {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostStore {
  create(input: NewPost): Promise<PostRecord>;
  listLatest(limit: number): Promise<PostRecord[]>;
}

interface RawPost extends NewPost {
  _id: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
}

function toRecord(doc: RawPost): PostRecord {
  return {
    _id: doc._id.toString(),
    authorUid: doc.authorUid,
    username: doc.username,
    caption: doc.caption,
    mediaUrl: doc.mediaUrl,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function createMongoPostStore(): PostStore {
  return {
    async create(input) {
      const doc = await Post.create(input);
      return toRecord(doc);
    },
    async listLatest(limit) {
      const docs = await Post.find().sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map(toRecord);
    },
  };
}