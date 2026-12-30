# scrapreactor.dev

A home for small browser tools. The app is being built in [small phases](docs/roadmap.md); see [dated logs](docs/logs/20261230.md) for progress.

## Develop

Requires Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, then stop the dev server before verifying a change
(Vite permits only one dev process per project):

```sh
npx playwright install chromium # first time only
npm run check
```

`check` runs Solid 2 lint rules, secret scanning, typecheck, build, and browser tests against the dev server. Playwright saves screenshots and traces for failed tests in `test-results/`. On NixOS, use the native-browser override documented in [the storage proof](docs/storage-proof.md). See [AGENTS.md](AGENTS.md) for agent workflow and [architecture](docs/architecture.md) for agreed boundaries. CI is configured for the same command, but no remote run has been verified.

The Phase 2 shell includes `/` and `/tools`, with a lazy `/fit` placeholder under `src/modules/`. The [SQLite/OPFS storage proof](docs/storage-proof.md) remains at `/storage-proof` for deferred real-mobile Safari and Chrome checks. No VFS has been chosen yet.

Cloudflare is the intended static host; Pages versus Workers and production headers are not yet decided or configured.

The supplied favicon and Apple touch icon are served from `public/`. The other app icons and `manifest.webmanifest` are staged there for Phase 7, but the manifest is intentionally not linked until offline installation is implemented.
