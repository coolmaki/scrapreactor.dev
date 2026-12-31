import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: {
      // NixOS can supply its native browser rather than Playwright's generic Linux binary.
      executablePath: process.env.PLAYWRIGHT_BROWSER_EXECUTABLE_PATH || undefined,
    },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  // Default tests must run on a dev build, where Solid emits coded diagnostics.
  // Preview runs are an explicit, separate manual check against a running server.
  webServer:
    process.env.PLAYWRIGHT_USE_PREVIEW && !process.env.CI
      ? undefined
      : {
          command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
          url: "http://127.0.0.1:4173",
          reuseExistingServer: false,
        },
});
