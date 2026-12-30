# 0002 — Repeatable checks and versioned agent guidance

Status: adopted as guardrail maintenance (2026-12-30), outside roadmap phases.

Use `npm run check` locally and in GitHub Actions: Solid 2-aware Oxlint,
Secretlint, the existing TypeScript + Vite build, then Playwright against the
Vite dev server. The browser fixture fails on coded Solid diagnostics, console
errors, and uncaught page errors on exercised pages. A production preview is
an explicit separate run; it cannot show dev diagnostics. Neither test runner
nor agent rules can prove unvisited UI or written-only module ownership.

`AGENTS.md` is short; installed Solid 2 skills stay version-matched in
`node_modules`, and `.agents/skills/` exposes pointers and project workflows.
The project-local Playwright CLI skill comes from `playwright-core@1.66.1`.
Third-party skills are reviewed snapshots, not automatically updated:

- Anthropic `frontend-design`: `anthropics/skills` commit
  `719bc4d770751e89b8937629f83a2f87bcdef070`, with its Apache-2.0 license.
- Vercel `web-design-guidelines`: `vercel-labs/agent-skills` commit
  `18e8440f8e9eebe072fe1617bf19af957e942a97`, including its pinned
  `references/command.md` (SHA-256 `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`).

Do not mistake skill reviews or OpenCode permissions for CI enforcement.
Remote CI, Cloudflare hosting, and production headers still need validation.
