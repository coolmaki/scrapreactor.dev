import sqlite3InitModule from "@sqlite.org/sqlite-wasm";
import type { Database, SAHPoolUtil } from "@sqlite.org/sqlite-wasm";
import type { ProofRequest, ProofResponse, ProofVfs } from "@/shared/db/protocol";

const files: Record<ProofVfs, string> = {
  "opfs-sahpool": "/storage-proof-sahpool.sqlite3",
  opfs: "/storage-proof-opfs.sqlite3",
};

const sqlitePromise = sqlite3InitModule();
let db: Database | undefined;
let vfs: ProofVfs | undefined;
let pool: SAHPoolUtil | undefined;

async function handle(request: ProofRequest): Promise<string | Uint8Array> {
  const sqlite = await sqlitePromise;

  if (request.type === "open") {
    if (db) throw new Error("Close the current database before opening another.");
    if (request.vfs === "opfs-sahpool") {
      pool ??= await sqlite.installOpfsSAHPoolVfs({ preserveOnInitFailure: true });
    } else if (!sqlite.capi.sqlite3_vfs_find("opfs")) {
      throw new Error("The OPFS VFS is unavailable in this browser or without COOP/COEP headers.");
    }

    vfs = request.vfs;
    db =
      vfs === "opfs"
        ? new sqlite.oo1.OpfsDb(files[vfs], "c")
        : new sqlite.oo1.DB(files[vfs], "c", vfs);
    if (db.dbVfsName() !== vfs) throw new Error(`Expected ${vfs} VFS, received ${db.dbVfsName()}.`);
    db.exec(
      "CREATE TABLE IF NOT EXISTS storage_proof (id INTEGER PRIMARY KEY CHECK (id = 1), body TEXT NOT NULL)",
    );
    return sqlite.version.libVersion;
  }

  if (!db || !vfs) throw new Error("Open a database first.");

  switch (request.type) {
    case "read":
      return String(db.selectValue("SELECT body FROM storage_proof WHERE id = 1") ?? "");
    case "save":
      db.exec({
        sql: "INSERT INTO storage_proof (id, body) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET body = excluded.body",
        bind: [request.text],
      });
      if (db.selectValue("SELECT body FROM storage_proof WHERE id = 1") !== request.text) {
        throw new Error("Read-after-write mismatch.");
      }
      return "Saved";
    case "close":
      db.close();
      db = undefined;
      return "Closed";
    case "export":
      return sqlite.capi.sqlite3_js_db_export(db);
    case "import": {
      // Never overwrite the live proof database: replacement/confirmation belongs to Phase 4.
      const filename = `/storage-proof-import-${vfs}.sqlite3`;
      if (vfs === "opfs-sahpool") {
        await pool!.importDb(filename, request.bytes);
      } else {
        await sqlite.oo1.OpfsDb.importDb(filename, request.bytes);
      }
      const imported = new sqlite.oo1.DB(filename, "r", vfs);
      try {
        if (imported.selectValue("PRAGMA integrity_check") !== "ok") {
          throw new Error("Imported SQLite file failed integrity_check.");
        }
        return String(imported.selectValue("SELECT body FROM storage_proof WHERE id = 1") ?? "");
      } finally {
        imported.close();
      }
    }
  }
}

let queue = Promise.resolve();
self.onmessage = (event: MessageEvent<ProofRequest>) => {
  const request = event.data;
  queue = queue.then(async () => {
    const response: ProofResponse = { id: request.id };
    try {
      response.result = await handle(request);
    } catch (error) {
      response.error = error instanceof Error ? error.message : String(error);
    }
    self.postMessage(response);
  });
};
