# Roadmap

One phase at a time. Each phase should leave the app runnable and its acceptance check repeatable. Record decisions, changes, and test results in `docs/logs/YYYYMMDD.md`.

- [x] **Phase 0 — Foundation.** SolidJS + TypeScript + Vite scaffold, agent workflow, Playwright smoke test, and CI. Acceptance: `npm run build` and `npm run test:e2e` pass locally; the CI workflow invokes both and retains failed-test artifacts.
- [x] **Phase 1 — Storage proof.** Prove SQLite WASM in a worker with OPFS: create, edit, close, reopen after interruption, export, and import. Desktop Chromium/Firefox validated both VFS candidates. The `ProofClient` abstraction keeps the VFS behind a single `open()` parameter, making a swap cheap if mobile needs a different backend. Mobile Chrome/Safari validation deferred to Phase 7.
  - [x] Desktop Chromium/Firefox: compare both candidates with persistence, interruption, round-trip and second-tab checks; see [storage proof](storage-proof.md).
  - [x] VFS abstraction is sufficient. Mobile validation moved to Phase 7.
- [x] **Phase 2 — Site shell.** `/` landing page, `/tools` catalog with pinned/recent tools above search, and lazily imported `/fit` placeholder for a gym progress tracker. Acceptance: browser tests verify navigation, search, and lazy loading.
- [x] **Phase 3 — Accounts.** Locally unique usernames, reopen the most recently used account at startup, one SQLite file keyed by username per account, and a shared worker API for tools. Acceptance: switching accounts and reloading preserve independent data.
  - [x] Account system: kebab-case username prompt on first visit, `lastAccount` in localStorage, auto-reopen on reload, one `<username>.sqlite3` file per account in OPFS.
  - [x] Shared worker API (`DBClient`): `exec(sql, params?)`, `query(sql, params?)`, `registerTables(appName, schema, version)` with automatic `<app>__` prefix enforcement and per-app `_meta` version tracking.
  - [x] Structure: `src/modules/` → `src/apps/`, `/tools` → `/apps`, language "tools" → "apps" throughout.
  - [x] Remove Phase 1 storage proof: `/storage-proof` route, `StorageProof.tsx`, `ProofClient`, `proof.worker.ts`, `protocol.ts`, storage e2e tests.
  - [x] Apps page restructure: Account section (username display, create/switch), Pinned, Recent, All apps (searchable).
  - [x] No-account flow: redirect to `/` from any route, username prompt on landing, post-create → `/apps`.
  - [x] Acceptance: create → close tab → reopen → same account + data intact; switch accounts → data isolated; Fit placeholder via new worker; direct URLs and back/forward work; all e2e tests updated.
  - [x] **Phase 3 redesign — December 2026.** Separate account pages (`/account/create`, `/account/switch`, `/account/settings`), input-level filtering on create, `knownAccounts` localStorage array, app icon grid with popover/bottom-sheet, tabbed catalog (All/Coming Soon), pin via context menu, section headers with CSS pseudo-element rules, top bar with switch/gear icons. See `docs/logs/20261231.md`.
- [ ] **Phase 4 — Backups.** Download a valid SQLite file for the current account; validate before importing one into the browser, and confirm before replacing data. Show unbacked changes near the top, per account. Acceptance: export/import round-trip and failed-import tests pass; writes update the indicator.
- [ ] **Phase 5 — Optional PIN.** Four-digit in-app lock, not encryption. Allow account switching while locked; gate the app's data and edits. Acceptance: browser tests cover setting, unlocking, and incorrect PINs.
- [ ] **Phase 6 — Shared presentation.** System/light/dark theme and English-first i18n shared by the shell and tools. Acceptance: theme choice persists; UI strings use the shared service.
- [ ] **Phase 7 — Offline PWA.** Install metadata and offline caching of the app shell, shipped tool bundles, and WASM. Desktop only needs the SPA; mobile Chrome and Safari need the offline PWA. Acceptance: installed mobile app launches and uses shipped tools offline; verify on real mobile Safari and Chrome.
  - [ ] Real mobile Chrome/Safari: validate the chosen VFS, record device-specific limits, and swap the VFS selection if needed under the existing `ProofClient` interface (carried over from Phase 1).

## Decisions

- Use paths on one origin (`/apps`, `/fit`); tool subdomains are deferred because browser storage is origin-specific.
- All tool data for an account lives in one SQLite file; different accounts have different files. Only minimal bootstrap metadata, such as the last account, lives outside the account database.
- Start with one active app tab. A second tab must fail clearly rather than risk writes; shared-database editing across tabs is a later goal.
- A PIN prevents accidental use through the app UI only. It does not encrypt or secure the SQLite file.
- Keep the implementation to one app and one database worker; add more infrastructure only when a phase requires it.
- The VFS backend (`opfs-sahpool` vs `opfs`) is abstracted behind `ProofClient.open(vfs)`. Desktop testing passes both candidates. Mobile validation is a Phase 7 checklist item rather than a blocking gate; the abstraction makes a swap cheap if needed.
- Grow the existing single-app structure as needed: `src/pages/` for site pages, `src/apps/<name>/` for lazy app modules, `src/shared/db/` for database access, and `tests/e2e/` for browser checks. No monorepo or per-tool packages yet.
- The Phase 1 storage proof UI, worker, client, and protocol are removed entirely in Phase 3. Fresh mobile VFS validation will be done in Phase 7 with a new harness if needed.
- Pins and recents are visit-only until persistent account data is implemented; do not store app preferences outside the account database.
- "Sync upload" means importing a local SQLite file, not a server or cross-device sync service. Precache shipped tools for offline use rather than adding per-tool caching rules.

## Handoff

Phases 0–3 are complete. Phase 1's mobile VFS validation is deferred to Phase 7.

Next: Phase 4 (backups) — download/import SQLite files with validation, and unbacked-change indicators per account.
