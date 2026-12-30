# 0001 — Local modules own their data

Status: agreed for future app phases (2026-12-30); not yet implemented.

Use one local-only SPA and one SQLite file per account. Site pages live in
`src/pages/`. Each shipped, lazy-loaded `src/modules/<name>/` owns its root
page and domain logic, reached at `/{name}`; `/` and `/tools` are reserved.
Modules may use shared code but not another module's implementation or tables.
Use `<name>__` table names as logical namespaces inside the same SQLite file.

This avoids a runtime plugin system and extra database files. The naming and
import conventions are not a security boundary or automatically enforced SQL
isolation. Choose a router and specific worker API when those phases begin.
