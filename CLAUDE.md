# CLAUDE.md – articles-app

Tiny sample app. Keep it tiny: no auth, no ORM, no CSS framework, no new dependencies without a reason.

- Workspace: `apps/api` (Fastify + better-sqlite3), `apps/web` (Next.js App Router), `packages/contract` (OpenAPI + types), `db/seed.sql`.
- Commands (root): `make install | lint | typecheck | test | build | openapi | e2e`. Run lint, typecheck, test before committing.
- API change → update the route schema in `apps/api/src/app.ts`, then `make openapi` and commit `packages/contract/*` too. The web app must only use types from `@articles/contract`.
- Lint/format is Biome only (`pnpm format` fixes most issues).
- Deploys are by commit SHA; `ecosystem.config.cjs` is what pm2 runs on staging. Don't change its paths without updating the harness.
