# Cloudflare Pages deployment

scrapreactor.dev is a static SPA deployed via **Cloudflare Pages**
with Git integration — no Wrangler CLI or Workers needed.

## Dashboard setup (one-time)

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), go to
   **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the GitHub repo and configure:

   | Setting | Value |
   |----------|-------|
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Framework preset | None |

3. Deploy. Cloudflare runs the build on every push to `main`.

## How it works

- `npm run build` runs TypeScript type-checking and `vite build`, outputting
  static files to `dist/`.
- `public/_headers` is copied into `dist/_headers` during the build.
  Cloudflare reads it and serves the COOP/COEP headers required by
  `@sqlite.org/sqlite-wasm` for OPFS access.
- Preview deployments are created automatically for every push to a
  non-`main` branch.

## Cache note

If you ever change `public/_headers`, purge the Cloudflare cache after
deploying (Dashboard → Pages → your project → Cache → Purge Everything).
Cloudflare may otherwise serve stale headers from its edge cache.

## Build environment

- Node.js 22.x (set via the dashboard, or add a `.node-version` file)
- `npm ci` is used, not `npm install` — Cloudflare runs `npm ci && npm run build` by default, but specifying `npm run build` as the build command
  is fine since `npm ci` runs as a separate install step.
