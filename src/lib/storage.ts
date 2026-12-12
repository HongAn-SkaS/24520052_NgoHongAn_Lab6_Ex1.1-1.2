import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Env } from '../config/env.js';

export const PRESIGN_TTL_SECONDS = 120;

export interface Storage {
  createUploadUrl(key: string, contentType: string): Promise<string>;
  putObject(key: string, body: Buffer, contentType: string): Promise<void>;
  publicUrl(key: string): string;
}

export function createR2Storage(env: Env): Storage {
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
    // Keeps checksum query parameters (computed for an empty body) out of presigned URLs.
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });

  return {
    createUploadUrl(key, contentType) {
      const command = new PutObjectCommand({
        Bucket: env.R2_BUCKET,
        Key: key,
        ContentType: contentType,
      });
      return getSignedUrl(client, command, {
        expiresIn: PRESIGN_TTL_SECONDS,
        // By default only the `host` header is signed; this binds Content-Type to the signature.
        signableHeaders: new Set(['content-type']),
      });
    },

    async putObject(key, body, contentType) {
      await client.send(
        new PutObjectCommand({
          Bucket: env.R2_BUCKET,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
    },

    publicUrl(key) {
      return `${env.CDN_BASE_URL.replace(/\/+$/, '')}/${key}`;
    },
  };
}