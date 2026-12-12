# Group B: Signed Direct Media Upload (Lab 6, Ex 1.1 + 1.2)

Express 5 + Mongoose 8 backend replacing GridFS with presigned direct uploads (Cloudflare R2 / S3-compatible).

## Endpoints
- `POST /api/v2/media/sign` (auth): validates MIME type and size, returns a 120s presigned PUT URL with Content-Type bound.
- `POST /api/v2/media/avatar` (auth): small-file proxy, Multer memory storage, 5MB limit, magic-byte validation.
- `GET /api/v2/posts` (public), `POST /api/v2/posts` (auth): metadata only, `mediaUrl` must be inside the caller's own folder.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in real values (Firebase service account, MongoDB, R2).
3. `npm run dev`

## Checks
`npm run typecheck` · `npm test` · `npm run build`

## Known issues
- `npm audit` reports advisories in the transitive `mongodb` driver under Mongoose 8; a patched 6.x driver is forced via `overrides`, remaining advisories need a driver 7.x / Mongoose 9 migration.
- The 5MB cap on presigned uploads applies to the declared size only (see docs/ARCHITECTURE.md).

## Docs
`project-rules.md` · `TASK_DECOMPOSITION.md` · `AI_AUDIT.md` · `docs/ARCHITECTURE.md`