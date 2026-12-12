# Architecture: Replacing GridFS with Signed Direct Uploads

## 1. Why GridFS is retired
- **Memory/CPU pressure:** every byte streams through the Node process, so concurrent uploads exhaust RAM and block the event loop.
- **Database bloat:** binaries inflate `fs.chunks`, slowing backups, replication and working-set caching in MongoDB.
- **No edge delivery:** files cannot sit behind a CDN; each download hits the API and the database.
- **Abandoned tooling:** `gridfs-stream` / `multer-gridfs-storage` are unmaintained and pull in vulnerable transitive dependencies.

## 2. Target flow (3 steps)
Client API (Express 5) Object storage (R2/S3)
  | 1. POST /api/v2/media/sign | |
  | Bearer <Firebase ID token>, {mimeType,size} |
  |---------------------------->| verify token, validate Zod |
  | | presign PUT (120s, Content-Type bound)
  |<----------------------------| { uploadUrl, publicUrl } |
  | 2. PUT file ----------------------------------------------->| (bytes never touch the API)
  | 3. POST /api/v2/posts { caption, mediaUrl: publicUrl } |
  |---------------------------->| verify token, check URL ownership, save metadata only

MongoDB stores only metadata (`authorUid`, `caption`, `mediaUrl`, timestamps).

## 3. Security controls
| Control | Where | Why |
|---|---|---|
| Firebase ID-token verification | auth middleware | Only authenticated users can request upload URLs |
| MIME allowlist + 5MB cap | Zod schema on `/sign` | Rejects disallowed/oversized declarations before signing |
| `expiresIn = 120s` (< 300s rule) | storage module | Limits the replay window of a leaked URL |
| `Content-Type` bound to signature | `signableHeaders` | Client cannot upload HTML/JS under an image MIME |
| Key derived from verified `uid` | `/sign` handler | No path traversal, no writing into other users' folders |
| `mediaUrl` ownership check | `/posts` handler | A post can only reference the caller's own uploaded evidence |
| Magic-byte check + Multer limits | avatar proxy | Small proxied files pass through server memory, so content is verified |

## 4. Known limitations (accepted)
- The 5MB limit applies to the **declared** size; a signed PUT URL does not cap real bytes. Mitigation: bucket lifecycle rules and storage quotas.
- Bytes uploaded directly to the bucket are not inspected by the API. Mitigation: serve from a separate CDN domain with `X-Content-Type-Options: nosniff`; add post-upload validation later.
- Multer's `fileFilter` sees only metadata, so signature checks run after buffering, never inside the filter.