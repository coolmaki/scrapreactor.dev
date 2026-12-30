# Phase 1 storage proof

The temporary UI at `/storage-proof` exercises one SQLite WASM database worker with two candidate OPFS VFSes. The site shell links to it from the footer so mobile checks can happen later. These are **separate test databases**; changing the selector does not migrate data. This is not the account/backup UI.

## Candidates and constraints

| VFS | Tradeoff | Status |
| --- | --- | --- |
| `opfs-sahpool` | No COOP/COEP requirement; fast, but exclusive access to its pool and no transparent multi-tab support. The proof holds a Web Lock to reject a second tab explicitly. Initialization uses `preserveOnInitFailure` so a failed install does not deliberately wipe existing pool files. | Desktop Chromium and Firefox pass; mobile devices pending. |
| `opfs` | Requires COOP/COEP for `SharedArrayBuffer` and has more involved locking; Safari versions before 17 have a known sub-worker bug. | Desktop Chromium and Firefox pass with isolation headers; mobile devices pending. |

No final VFS has been selected. The default selector value is a **test starting point**, not the production decision. SQLite's [persistence guidance](https://sqlite.org/wasm/doc/trunk/persistence.md) describes both backends, including SAH pool's exclusive file handles and the standard VFS's Safari and isolation limitations. The worker uses the library API rather than the deprecated Worker1/promiser API. The SQLite files currently use rollback journaling; WAL requires exclusive locking in this WASM build and is not needed for the proof.

Vite dev/preview sends COOP/COEP headers for testing `opfs`. A production host would need equivalent headers **if that VFS is chosen**. OPFS also needs a secure context: use HTTPS for testing on phones (HTTP on a LAN address is not sufficient). Do not interpret a Playwright mobile viewport or WebKit run as a real iOS Safari test.

## Repeatable checks

Run `npm ci` and `npm run check` (or `npm run build` and `npm run test:e2e` individually). Playwright checks both VFSes in Chromium: create/edit a note, close/reopen, terminate/restart the worker, reload the page, export a SQLite file, import it into a **separate** test database, run `integrity_check`, reject a bad import, and reject a concurrent tab. To run Firefox locally, install its Playwright binary (`npx playwright install firefox`) and run `npm run test:e2e -- --browser firefox`. The default CI command still tests Chromium only. Default browser tests start Vite **dev** so Solid diagnostics are visible, and cannot reuse an existing server; stop a separate `npm run dev` process first. To exercise the production bundle separately, start `npx vite preview --host 127.0.0.1 --port 4173 --strictPort`, then run `PLAYWRIGHT_USE_PREVIEW=1 npm run test:e2e`. Preview has no Solid development diagnostics. The NixOS-specific browser launch override is `PLAYWRIGHT_BROWSER_EXECUTABLE_PATH`; it does not affect CI.

On **real mobile Chrome and Safari**, serve the app over HTTPS from a secure origin with the needed COOP/COEP headers, and repeat for **each** VFS:

1. Select the VFS, create and edit a distinctive note, save, close/reopen, and verify the text.
2. Interrupt the worker, then hard-reload or force-quit/relaunch the browser; verify the saved text and try another edit.
3. Export the SQLite file; import it using the file picker; verify the imported note matches and the integrity check passes. Confirm the exported file opens as SQLite on another device if possible.
4. Open a second tab to the same origin while the first is active; confirm it cannot write, then close the first and reload the second.
5. Record device, OS, browser version, VFS, results, storage quota/incognito limitations, and any COOP/COEP or download/file-picker issues in the dated log. Test on real Safari, not just Playwright WebKit.

The test kills the worker **after** an acknowledged write. Abrupt failure *during* a transaction, storage eviction, Safari versions below 17, and long-term quota behavior are not covered by this proof. Real-mobile checks have been deferred until final mobile validation by request. Do not mark Phase 1 complete or choose a VFS until those checks and any device-specific limits have been recorded.
