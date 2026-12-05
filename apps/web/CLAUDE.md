# CLAUDE.md – apps/web

Next.js App Router, server-rendered. Pages: `/` (list) and `/articles/[id]` (detail, `notFound()` when missing).

- Data access only through `lib/api.ts`, which reads `API_URL` (default http://127.0.0.1:4000) and always uses `cache: "no-store"`. Types come from `@articles/contract`; never hand-write API types.
- Every element a test needs gets a `data-testid` (`article-list`, `article-item`, `article-link`, `article-title`, `article-body`, `not-found`). Don't rename them without updating `e2e/`.
- Styling: inline `style` only. No CSS framework.
- Commands: `pnpm typecheck` (runs `next typegen` first), `pnpm build`, `BASE_URL=http://host:3000 pnpm e2e`.
- Traps: pages fetch at request time (`dynamic = "force-dynamic"`), so `next build` must not need the API. In Next 16 `params` is a Promise; await it. `next-env.d.ts` is generated, not committed.
