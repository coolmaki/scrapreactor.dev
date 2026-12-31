import { defineConfig } from "oxlint";
import solidV2 from "eslint-plugin-solid/configs/v2-strict";

export default defineConfig({
  jsPlugins: ["eslint-plugin-solid"],
  settings: solidV2.settings,
  rules: {
    ...solidV2.rules,
    "no-restricted-imports": [
      "error",
      {
        paths: [
          { name: "solid-js/web", message: "Solid 2 web APIs are in @solidjs/web." },
          { name: "solid-js/store", message: "Solid 2 stores are in solid-js." },
        ],
      },
    ],
  },
  overrides: [
    {
      files: ["src/**/*.tsx"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              { name: "solid-js/web", message: "Solid 2 web APIs are in @solidjs/web." },
              { name: "solid-js/store", message: "Solid 2 stores are in solid-js." },
              {
                name: "@sqlite.org/sqlite-wasm",
                message: "UI code must use the database client, not SQLite WASM directly.",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["tests/e2e/**/*.spec.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              {
                name: "@playwright/test",
                message: "Import test and expect from ./fixtures to catch Solid diagnostics.",
              },
            ],
          },
        ],
      },
    },
  ],
});
