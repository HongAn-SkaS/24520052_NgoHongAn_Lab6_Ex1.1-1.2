import type { RequestHandler } from 'express';
import { HttpError } from '../lib/httpError.js';

export interface VerifiedToken {
  uid: string;
  name?: string;
  email?: string;
}

export type TokenVerifier = (idToken: string) => Promise<VerifiedToken>;

// Express 5 forwards rejected promises and thrown errors to the error middleware.
export function createAuthMiddleware(verifyToken: TokenVerifier): RequestHandler {
  return async (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new HttpError(401, 'Missing bearer token');
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      throw new HttpError(401, 'Missing bearer token');
    }

    try {
      req.user = await verifyToken(token);
    } catch {
      throw new HttpError(401, 'Invalid or expired token');
    }
    next();
  };
}