import { Schema, model } from 'mongoose';

const PostSchema = new Schema(
  {
    authorUid: { type: String, required: true },
    username: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true, maxlength: 500 },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true },
);

// Feed query: .sort({ createdAt: -1 }); per-author timeline: filter by authorUid, newest first.
PostSchema.index({ createdAt: -1 });
PostSchema.index({ authorUid: 1, createdAt: -1 });

export const Post = model('Post', PostSchema);