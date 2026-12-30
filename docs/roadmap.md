# Roadmap

One phase at a time. Each phase should leave the app runnable and its acceptance check repeatable. Record decisions, changes, and test results in `docs/logs/YYYYMMDD.md`.

- [x] **Phase 0 — Foundation.** SolidJS + TypeScript + Vite scaffold, agent workflow, Playwright smoke test, and CI. Acceptance: `npm run build` and `npm run test:e2e` pass locally; the CI workflow invokes both and retains failed-test artifacts.
- [ ] **Phase 1 — Storage proof.** Prove SQLite WASM in a worker with OPFS: create, edit, close, reopen after interruption, export, and import. Select and document a VFS after checking desktop Chromium/Firefox and mobile Chrome/Safari. Acceptance: persistence and round-trip checks pass on supported browsers; record any device-specific limits.
  - [x] Desktop Chromium/Firefox: compare both candidates with persistence, interruption, round-trip and second-tab checks; see [storage proof](storage-proof.md).
  - [ ] Real mobile Chrome/Safari: run the device checklist, record limits, then choose and document a VFS. **Deferred to final mobile validation by request; Phase 1 remains open.**
- [x] **Phase 2 — Site shell.** `/` landing page, `/tools` catalog with pinned/recent tools above search, and lazily imported `/fit` placeholder for a gym progress tracker. Acceptance: browser tests verify navigation, search, and lazy loading.
- [ ] **Phase 3 — Accounts.** Locally unique usernames, reopen the most recently used account at startup, one SQLite file keyed by username per account, and a shared worker API for tools. Acceptance: switching accounts and reloading preserve independent data.
- [ ] **Phase 4 — Backups.** Download a valid SQLite file for the current account; validate before importing one into the browser, and confirm before replacing data. Show unbacked changes near the top, per account. Acceptance: export/import round-trip and failed-import tests pass; writes update the indicator.
- [ ] **Phase 5 — Optional PIN.** Four-digit in-app lock, not encryption. Allow account switching while locked; gate the app's data and edits. Acceptance: browser tests cover setting, unlocking, and incorrect PINs.
- [ ] **Phase 6 — Shared presentation.** System/light/dark theme and English-first i18n shared by the shell and tools. Acceptance: theme choice persists; UI strings use the shared service.
- [ ] **Phase 7 — Offline PWA.** Install metadata and offline caching of the app shell, shipped tool bundles, and WASM. Desktop only needs the SPA; mobile Chrome and Safari need the offline PWA. Acceptance: installed mobile app launches and uses shipped tools offline; verify on real mobile Safari and Chrome.

## Decisions

- Use paths on one origin (`/tools`, `/fit`); tool subdomains are deferred because browser storage is origin-specific.
- All tool data for an account lives in one SQLite file; different accounts have different files. Only minimal bootstrap metadata, such as the last account, lives outside the account database.
- Start with one active app tab. A second tab must fail clearly rather than risk writes; shared-database editing across tabs is a later goal.
- A PIN prevents accidental use through the app UI only. It does not encrypt or secure the SQLite file.
- Keep the implementation to one app and one database worker; add more infrastructure only when a phase requires it.
- Grow the existing single-app structure as needed: `src/pages/` for site pages, `src/modules/<name>/` for lazy tool modules, `src/shared/db/` for database access, and `tests/e2e/` for browser checks. No monorepo or per-tool packages yet.
- Reserve `/storage-proof` as a site-only route so Phase 1 mobile checks remain possible after the Phase 2 shell replaces the temporary `/` UI. Pins and recents are visit-only until account data is implemented; do not store tool preferences outside the account database.
- “Sync upload” means importing a local SQLite file, not a server or cross-device sync service. Precache shipped tools for offline use rather than adding per-tool caching rules.

## Handoff

Phases 0 and 2 are complete locally. Phase 1 mobile checks and VFS selection were explicitly deferred until final mobile validation; leave that phase open and keep `/storage-proof` available. Next in sequence is Phase 3 (accounts), but its storage design must account for the still-unselected VFS. CI is configured but has not run remotely. See the latest dated log and [storage proof](storage-proof.md) for checks and limits.
