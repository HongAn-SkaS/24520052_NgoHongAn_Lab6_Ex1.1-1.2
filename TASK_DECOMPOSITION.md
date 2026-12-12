# TASK_DECOMPOSITION.md — Group B (Ex 1.1 + Ex 1.2)

**Goal:** Replace legacy GridFS with a direct, presigned-upload backend: Express 5 + Mongoose 8, authenticated signing endpoint, hardened ingestion.
**Out of scope:** React UI (Group A), MCP/agents (Group C). Optional stretch: T10.

| ID | Task | Ex | Deliverable | Done when |
|----|------|----|-------------|-----------|
| T1 | Repo + docs skeleton | – | project-rules.md, TASK_DECOMPOSITION.md, AI_AUDIT.md, .gitignore | Docs committed |
| T2 | Scaffold Express 5 + TS strict + env validation + test runner | 1.2 | App factory, `/health`, error middleware, Vitest | `typecheck` + `test` pass |
| T3 | Architecture write-up | 1.1 | `docs/ARCHITECTURE.md` (why GridFS fails, 3-step flow, threat model) | Covers all 3 slide points |
| T4 | Firebase Bearer-token middleware | 1.2 | `verifyFirebaseToken` (injectable verifier) | Missing/invalid token → 401 |
| T5 | `POST /api/v2/media/sign` | 1.1/1.2 | Zod (MIME allowlist, ≤ 5MB), `expiresIn ≤ 300`, ContentType bound | Tests: 401 / 400 / 200 |
| T6 | Hardened avatar proxy | 1.2 | Multer ≥ 2.3.0, `fileSize ≤ 5MB`, magic-byte check | Fake PNG → 400 |
| T7 | Mongoose 8 `Post` + `/api/v2/posts` | 1.2 | Strict schema, compound indexes, ownership check on `mediaUrl` | 401 test + typecheck |
| T8 | Verification | both | typecheck, tests, forbidden-pattern scan, `npm audit`, multer version | All pass |
| T9 | AI audit + README + release | both | ≥ 2 real entries, README, tag `group-b-v1` | Repo pushed |
| T10 | (Stretch) React `ImageUpload` with progress bar | Sprint 2 | Standalone Vite client | Optional |