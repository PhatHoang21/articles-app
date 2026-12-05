# articles-app

Deliberately tiny sample app for the AI-agent PoC: two API endpoints, two pages, one table.

| Part     | Path                | Stack                                               |
| -------- | ------------------- | --------------------------------------------------- |
| API      | `apps/api`          | Fastify + better-sqlite3, OpenAPI via route schemas |
| Contract | `packages/contract` | `openapi.json` + generated TypeScript types         |
| Web      | `apps/web`          | Next.js App Router, server-rendered                 |
| E2E      | `apps/web/e2e`      | Playwright                                          |

## Run locally

```bash
make install
pnpm --filter @articles/api dev     # API on http://127.0.0.1:4000
pnpm --filter @articles/web dev     # web on http://127.0.0.1:3000
BASE_URL=http://127.0.0.1:3000 make e2e
```

`make lint typecheck test build` is what CI runs. `make openapi` regenerates the contract after changing an API route schema.

## Staging

Deployed by commit SHA with `ssh deploy@<host> <sha>`; pm2 runs `ecosystem.config.cjs` from `/srv/articles-app/current`. The SQLite DB lives in `/srv/articles-app/shared/articles.db` and survives releases.
