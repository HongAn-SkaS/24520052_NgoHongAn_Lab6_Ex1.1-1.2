# project-rules.md — Group B

## Stack (approved)
Node >= 20, Express 5, TypeScript strict (NodeNext ESM), Mongoose 8, Zod, firebase-admin,
@aws-sdk/client-s3 + @aws-sdk/s3-request-presigner (Cloudflare R2 / S3), Multer >= 2.3.0 (avatar proxy only),
Vitest + Supertest.

## Forbidden patterns
- gridfs-stream, multer-gridfs-storage, any GridFS usage
- Mongoose error-first callbacks; `useNewUrlParser` / `useUnifiedTopology`
- Any `*.herokuapp.com` URL
- Hardcoded secrets; committed `.env` files; logging of tokens, keys or env values
- `any` type annotations
- Trusting client-declared MIME type alone for proxied binaries
- Presigned URLs with `expiresIn` > 300 seconds

## Required practices
- All configuration comes from a Zod-validated env module; `.env.example` is committed, `.env` is not.
- Every mutating route is behind the Firebase auth middleware.
- Every request body/input crosses a Zod parse boundary before use.
- Errors are JSON: 400 (validation), 401 (auth), 404, 500 (no internals leaked).
- Express 5 native async handlers: no manual try/catch just to forward errors.
- Each endpoint has tests for its 401, 400 and success paths.

## Verification before each push
1. `npm run typecheck` → 0 errors
2. `npm test` → all green
3. Forbidden-pattern scan → no output

## Commit convention
Atomic Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.