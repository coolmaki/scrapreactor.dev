# Architecture and boundaries

This is a single-origin Solid 2 SPA. It is local-only: no backend, remote API,
or server-side auth. Browser data belongs in SQLite WASM in a worker, with one
SQLite file per local account when the accounts phase is built. Only minimal
bootstrap metadata may live outside that file. The PIN phase is a UI lock,
not encryption. See `docs/roadmap.md` for the order and acceptance checks.

**What exists today:** `src/App.tsx` hosts the Phase 2 site shell with
`src/pages/` for site pages and `src/modules/fit/` for the lazy Fit placeholder.
`/storage-proof` keeps the Phase 1 proof reachable; `src/shared/db/` contains
its worker, client, and message protocol. The small History API router has no
new dependency. Pins and recents exist for the current visit only; no tool
preferences live outside the future account SQLite file. No account system,
functional Fit tracker, PWA, or production hosting is present.

**Agreed shape for future phases (not a request to scaffold it now):**

```text
src/App.tsx                app shell/composition
src/pages/                 site-only pages: / and /tools
src/modules/<name>/        module's root page, UI, domain logic, schema and queries
src/shared/db/             shared database persistence infrastructure
src/shared/ui/             reusable UI, if needed
tests/e2e/                 user-visible browser checks
```

`/{name}` will lazy-load a shipped module's root page (for example, `/fit`).
`/` and `/tools` are reserved site routes, and `/storage-proof` is reserved for
the deferred mobile checks. Other site routes must be reserved before adding
them. The current History API navigation is intentionally small; nested paths
and any future routing library are undecided. Modules ship with the app, rather
than being installed at runtime.
The app should ship assets it needs for eventual offline use; offline PWA
installation and caching belong to roadmap Phase 7, not this maintenance work.

Each module owns its own logic and SQLite tables. Tables in the single account
file use a logical `<name>__` prefix; this is **not** a separate SQLite
`ATTACH` schema. A module may import `shared/` but must not import another
module or read/write its tables. `shared/` should not depend on module UI.
These module boundaries are **instructions for correctness, not an enforced
SQL sandbox**; there is no module handle or authorizer yet. Keep one worker
and add infrastructure only when an app phase needs it.

The intended static host is Cloudflare, but Pages versus Workers, production
routing, and the isolation headers needed if the `opfs` VFS is chosen are not
decided or deployed. Real mobile Chrome/Safari storage proof remains open.
