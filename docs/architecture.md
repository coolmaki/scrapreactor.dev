# Architecture and boundaries

This is a single-origin Solid 2 SPA. It is local-only: no backend, remote API,
or server-side auth. Browser data belongs in SQLite WASM in a worker, with one
SQLite file per local account. Only minimal bootstrap metadata (`lastAccount` in
localStorage) may live outside that file. The PIN phase is a UI lock,
not encryption. See `docs/roadmap.md` for the order and acceptance checks.

**What exists today:** `src/App.tsx` hosts the Phase 2/3 site shell with
`src/pages/` for site pages and `src/apps/fit/` for the lazy Fit placeholder.
The shared worker (`src/shared/db/worker.ts`) serves all apps through the
`DBClient` class. A `DBContext` provides the client to the component tree.
`/storage-proof` and the Phase 1 proof infrastructure are removed; fresh
mobile VFS validation is deferred to Phase 7.

The worker opens one `<username>.sqlite3` file per account via `opfs-sahpool`
VFS. Apps call `registerTables(appName, schema, version)` to declare their
tables. The worker enforces a `<app>__` table-name prefix automatically and
tracks schema versions in a `_meta` table (`app_name | schema_version`).
Migrations run when the declared version exceeds the stored version.

An account guard redirects unauthenticated visitors to `/` and, when an
account exists, redirects `/` to `/apps`. The account switcher on `/apps`
creates a new DBClient per account; data isolation is per-SQLite-file.

**Agreed shape:**

```text
src/App.tsx                app shell/composition with account guard
src/pages/                 site-only pages: / and /apps
src/apps/<name>/           app module's root page, UI, domain logic, schema, queries
src/shared/db/             shared database worker, client, protocol, and context
src/shared/ui/             reusable UI, if needed
tests/e2e/                 user-visible browser checks
```

`/apps` is the reserved catalog route. `/{name}` lazy-loads a shipped app's
root page (for example, `/fit`). The current History API navigation is
intentionally small; nested paths and any future routing library are undecided.
Modules ship with the app, rather than being installed at runtime.
The app should ship assets it needs for eventual offline use; offline PWA
installation and caching belong to roadmap Phase 7, not this maintenance work.

Each app owns its own logic and SQLite tables. Tables in the single account
file use a logical `<name>__` prefix enforced by the worker's `registerTables`;
this is **not** a separate SQLite `ATTACH` schema. An app may import `shared/`
but must not import another app or read/write its tables. `shared/` should not
depend on app UI. These app boundaries are **instructions for correctness,
not an enforced SQL sandbox** — raw SQL queries via `exec()` can bypass the
prefix convention.

The intended static host is Cloudflare, but Pages versus Workers, production
routing, and the isolation headers needed if the `opfs` VFS is chosen are not
decided or deployed. Real mobile Chrome/Safari storage proof remains open.
