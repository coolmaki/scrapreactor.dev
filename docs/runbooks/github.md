# GitHub CI/CD

CI runs on every push and on pull requests to `live`.
The workflow lives in `.github/workflows/ci.yml`.

## Branch strategy

- `main` — development branch. Push freely; no CI triggers.
- `live` — production branch. Squash-merge from `main` when a batch
  of changes is ready. Every push and PR to `live` triggers CI.
- Cloudflare Pages deploys on push to `live` (see
  `docs/runbooks/cloudflare.md`).

## Pipeline

`npm run check` runs four stages in sequence:

| Stage | Command | What it catches |
|-------|---------|-----------------|
| Lint | `oxlint --max-warnings=0 .` | Solid patterns, unused imports, type-safety gaps |
| Secrets scan | `secretlint "**/*"` | Accidentally committed keys or tokens |
| Build | `npm run typecheck && vite build` | TypeScript errors, Vite bundle errors |
| E2E tests | `playwright test` | Real browser: navigation, lazy loading, storage |

If any stage fails, Playwright screenshots and traces in `test-results/`
are uploaded as the `playwright-results` artifact and kept for 7 days.

## How the tests run

Playwright starts `vite dev` automatically in CI and runs against it
(port 4173). This is intentional — the Solid 2 dev build emits coded
diagnostics that the test fixtures catch. Tests never run against the
production build in CI.

## Inspecting failures

1. Open the failed run on GitHub → **Artifacts** → download `playwright-results`.
2. Screenshots are in `test-results/**/*.png`.
3. For a full trace: `npx playwright show-trace <trace.zip>`.

## Runner

- **ubuntu-latest** (currently 24.04)
- Node 22.x
- Chromium installed via Playwright

## Adding to the pipeline

- If a new check script is added to `package.json`, call it from
  `npm run check` so CI picks it up automatically.
- No separate deploy job — Cloudflare Pages handles deployment directly
  from the Git repo (see `docs/runbooks/cloudflare.md`).
