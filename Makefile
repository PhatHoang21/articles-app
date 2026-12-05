.PHONY: install lint typecheck test build openapi e2e

install:
	pnpm install --frozen-lockfile

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

build:
	pnpm build

openapi:
	pnpm openapi

# BASE_URL defaults to http://127.0.0.1:3000 (see apps/web/playwright.config.ts)
e2e:
	pnpm e2e
