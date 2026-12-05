# CLAUDE.md – apps/api

Fastify + better-sqlite3 API. Endpoints: `GET /health`, `GET /articles`, `GET /articles/:id`.

- `src/app.ts` – `buildApp({ dbPath })` factory with all routes and schemas. `src/server.ts` – listens on `HOST`/`PORT` (default 127.0.0.1:4000), DB at `DB_PATH` (default `./data/articles.db`).
- `src/db.ts` – creates the `articles` table and loads `db/seed.sql` when empty. Plain SQL, no ORM.
- Tests: `pnpm test` (vitest, `fastify.inject`, in-memory DB). Add a test for every new route, including the error cases.
- Every route needs a full `schema` (params + response per status). After changing one, run `make openapi` at the root and commit the regenerated contract.
- Traps: response schemas strip unknown fields, so a new column must also be added to the schema. Use `.js` in relative imports (NodeNext ESM). better-sqlite3 is native; pnpm must be allowed to build it (`allowBuilds` in pnpm-workspace.yaml).
