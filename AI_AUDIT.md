# AI_AUDIT.md — Group B

Log every real case where AI-generated code or guidance was wrong, outdated, or insecure.

## Entry template
### [YYYY-MM-DD] Short title
1. **Prompt issued:** (exact text you gave the AI)
2. **Faulty AI output:** (exact snippet or API that was wrong)
3. **Root cause:** (why it was wrong, e.g. outdated training data)
4. **Verified fix:** (what you changed, how you tested it, commit hash)

## Entries
### [2026-12-13] Course code contract does not bind Content-Type to the presigned URL
1. **Prompt issued:** Implemented `POST /api/v2/media/sign` following the Slide 25 contract (`getSignedUrl(s3, command, { expiresIn: 120 })` with `ContentType` on `PutObjectCommand`).
2. **Faulty output:** A test asserting `X-Amz-SignedHeaders` contains `content-type` failed: `expected 'host' to contain 'content-type'`. The URL only signed `host`, so a client could PUT any Content-Type.
3. **Root cause:** AWS SDK v3 does not sign `Content-Type` in presigned URLs by default (it must be listed in `signableHeaders`).
4. **Verified fix:** Added `signableHeaders: new Set(['content-type'])`; the same test turned green. Commit: <hash>.

### [2026-12-13] Multer guidance mismatched the actual advisory and the filter's capabilities
1. **Prompt issued:** Followed the Slide 11/39 requirement to harden Multer (>= 2.3.0, signature checks inside a synchronous fileFilter).
2. **Faulty output:** The slide describes GHSA-qvfw-j98x-7q72 differently from the published advisory (file-size-limit bypass via async fileFilter race). A newer high-severity advisory (async fileFilter crash) is fixed only in 2.5.0. Also, `fileFilter` receives no file bytes, so signatures cannot be checked there.
3. **Root cause:** Secondary summaries of CVEs and an API assumption not checked against Multer's documented `fileFilter` signature.
4. **Verified fix:** Pinned to multer 2.5.0 (`npm ls multer`), kept `fileFilter` synchronous (MIME metadata only), and moved magic-byte checks into the handler; tests cover disguised executables and mismatched signatures. Commit: <hash>.

### [2026-12-13] Wrong assumption about presigned URL addressing style
1. **Prompt issued:** Asked the AI to write tests for the signing endpoint.
2. **Faulty output:** Assertion `expect(upload.pathname).toContain('/test-bucket/evidence/user-1/')` failed with received `/evidence/user-1/<uuid>.png`.
3. **Root cause:** The test assumed path-style addressing; the SDK uses virtual-hosted style, so the bucket is in the hostname.
4. **Verified fix:** Assert `hostname.endsWith('.r2.cloudflarestorage.com')` and `pathname` contains `/evidence/user-1/`. Commit: <hash>.