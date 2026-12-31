import { expect, test as base } from "@playwright/test";

const solidDiagnostic = /^\[[A-Z][A-Z0-9_]+\]/;

export const test = base.extend<{ browserDiagnostics: void }>({
  browserDiagnostics: [
    async ({ context }, use) => {
      const failures: string[] = [];
      const onConsole = (message: { type(): string; text(): string }) => {
        if (message.type() === "error" || solidDiagnostic.test(message.text())) {
          failures.push(`${message.type()}: ${message.text()}`);
        }
      };
      const onWebError = (webError: { error(): Error }) => {
        failures.push(`uncaught: ${webError.error().message}`);
      };

      // BrowserContext events include every page, including tabs opened during a test.
      context.on("console", onConsole);
      context.on("weberror", onWebError);
      await use();
      context.off("console", onConsole);
      context.off("weberror", onWebError);
      expect(failures, "browser errors and coded Solid diagnostics").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
