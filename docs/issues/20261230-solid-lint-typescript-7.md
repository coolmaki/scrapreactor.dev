# Solid lint / TypeScript 7 peer mismatch

- `eslint-plugin-solid@0.18.1` pulls `@typescript-eslint/utils@8.79.0`, which declares TypeScript `<6.1`; this project uses TypeScript 7.1.2. `npm ci` warns and `npm ls` fails. The tested Solid 2 lint rules, build, and e2e tests pass.
- Impact: dev tooling only; no production bundle exposure.
- Close when a Solid 2 linter supports TypeScript 7 without reintroducing vulnerable `parse5@7`, and `npm ci`, `npm ls`, `npm audit`, and `npm run check` pass.
