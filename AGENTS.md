# Working on scrapreactor.dev

Read `docs/roadmap.md`, the latest file in `docs/logs/`, and `docs/architecture.md` before editing. Work on one app phase at a time; don't scaffold later phases. Guardrail maintenance is separate from roadmap progress.

## Before writing code

- The app is local-only: no backend, auth service, or runtime API. Each account will have one SQLite file; the current UI is a storage proof, not the site shell.
- Future site pages go under `src/pages/`; each lazy-loaded module's root page and logic go under `src/modules/<name>/`. Modules may use `shared/` but must not import other modules or read/write their tables. Tables use a logical `<name>__` prefix in the same file. **Module isolation is a written convention, not a database security boundary.**
- This is **Solid 2**, not React or Solid 1. Before Solid edits, read `node_modules/solid-js/CHEATSHEET.md` and `node_modules/solid-js/skills/solid-2.0/SKILL.md`. Props stay reactive via `props.x`; call accessors at the JSX boundary; `createEffect` takes compute and apply functions; stores use draft setters. For a `[CODE]` warning, use `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` and fix its cause.
- Repo skills live in `.agents/skills/`: `add-feature`, `write-e2e`, `ui-conventions`, and the installed-version Solid guides. Use `frontend-design` for new/redesigned UI, `web-design-guidelines` for UI review, and `playwright-cli` for exploratory browser work. Third-party advice does not override Solid 2 or offline requirements.

## Build → run → test → verify

1. Run `npm ci` (Node.js 22.18+); once per machine run `npx playwright install chromium`.
2. Inspect the app with `npm run dev` at Vite's URL; **stop that dev server** before running tests (Vite permits only one dev process per project).
3. Run `npm run check`: Solid 2 lint/import checks, secret scan, TypeScript + production build, and browser tests against Vite's **dev** server. CI runs the same command. Browser tests must import `tests/e2e/fixtures.ts` to catch coded Solid diagnostics on every tested page. Do not skip, weaken, or delete tests or silence errors to pass.
4. Inspect `test-results/` screenshots and traces on failure; use `npx playwright show-trace <trace.zip>` when needed. Playwright's WebKit is **not** real mobile Safari; test real phones in the storage and PWA phases.
5. Record changes, exact checks, and remaining risk in `docs/logs/YYYYMMDD.md`. Track open issues in `docs/issues/YYYYMMDD-<slug>.md`; delete an issue file once resolved and record the resolution in the dated log. For app phases, update the relevant roadmap checklist only after acceptance passes; maintenance does not advance the roadmap.

Ask before adding dependencies or changing architecture. Do not push, deploy, touch real secrets, or run destructive Git commands without explicit authorization. `opencode.jsonc` provides some tool prompts/denials, not a security sandbox.
