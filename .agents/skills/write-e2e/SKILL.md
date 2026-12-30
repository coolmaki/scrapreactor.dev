---
name: write-e2e
description: Write or debug Playwright browser tests for scrapreactor.dev, including Solid diagnostics and local persistence.
---

# Write an e2e test

1. Read `playwright.config.ts`, `tests/e2e/fixtures.ts`, and the nearby specs.
   Import `test` and `expect` from `./fixtures` so every exercised page fails
   on browser errors and coded Solid diagnostics.
2. Test observable behavior with role/label locators and retrying assertions.
   Include the module root route and important interactions; cover persistence
   and interruption when data is involved. Never delete or skip an existing
   test to make a run pass.
3. The default suite starts the Vite **dev** server, where Solid reports
   diagnostics. The production-preview run is separate and does not validate
   those diagnostics. Use the `playwright-cli` skill for exploratory browser
   work, not in place of committed tests.
4. Run `npm run test:e2e`. Inspect the screenshot and trace in `test-results/`
   on failure. Playwright's WebKit/device emulation is not a real iOS Safari
   test; the roadmap calls for real mobile devices in the storage/PWA phases.
