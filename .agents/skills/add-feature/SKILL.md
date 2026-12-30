---
name: add-feature
description: Add an approved app phase or module in scrapreactor.dev while respecting local-only architecture and checks.
---

# Add an approved feature

1. Read `docs/roadmap.md`, the latest dated log, and `docs/architecture.md`.
   Confirm the requested phase is the current one; do not scaffold later phases.
2. Before Solid edits, load `solid-2-0` and check the installed cheatsheet.
   For UI work, load `frontend-design` when a design brief is available.
3. Put a module's root page, UI, and domain logic under `src/modules/<name>/`.
   Keep site-only pages in `src/pages/`. A module may depend on `shared/`, but
   must not import or query another module's private code or tables. The
   current `src/App.tsx` and storage proof are temporary, not the future shell.
4. Keep data in the local SQLite file, and do not add APIs, auth, or remote
   runtime dependencies. Do not implement a database sandbox merely to enforce
   the written module convention.
5. Load `write-e2e` for changed user flows. Inspect the app using `npm run dev`,
   then run `npm run check`; report failures rather than weakening checks.
6. Update the relevant roadmap checklist only after its acceptance check
   passes. Append the actual checks and remaining risks to the dated log.
