import sqlite3InitModule from "@sqlite.org/sqlite-wasm";
import type { Database, SAHPoolUtil, Sqlite3Static } from "@sqlite.org/sqlite-wasm";
import type { DBMessage, DBResponse } from "@/shared/db/protocol";

let sqlite: Sqlite3Static | undefined;
let db: Database | undefined;
let pool: SAHPoolUtil | undefined;
let checkedApps = new Set<string>();

async function ensureSqlite(): Promise<Sqlite3Static> {
  sqlite ??= await sqlite3InitModule();
  return sqlite;
}

/** Prefix every CREATE TABLE name with `<appName>__`, canonicalising IF NOT EXISTS. */
function prefixTables(appName: string, schema: string): string {
  return schema.replace(
    /CREATE\s+TABLE\s+(IF\s+NOT\s+EXISTS\s+)?(\w+)/gi,
    (_match, _ifNotExists, name: string) => `CREATE TABLE IF NOT EXISTS ${appName}__${name}`,
  );
}

async function handle(request: DBMessage): Promise<unknown> {
  const s = await ensureSqlite();

  switch (request.type) {
    case "open": {
      if (db) {
        db.close();
        db = undefined;
      }
      checkedApps.clear();

      pool ??= await s.installOpfsSAHPoolVfs({ preserveOnInitFailure: true });
      const filename = `/${request.username}.sqlite3`;
      db = new s.oo1.DB(filename, "c", "opfs-sahpool");

      db.exec(
        "CREATE TABLE IF NOT EXISTS _meta (app_name TEXT PRIMARY KEY, schema_version INTEGER NOT NULL)",
      );

      return { opened: request.username };
    }

    case "register": {
      if (!db) throw new Error("No database open.");
      if (checkedApps.has(request.appName)) {
        return { registered: request.appName, migrated: false };
      }

      const rows = db.exec({
        sql: "SELECT schema_version FROM _meta WHERE app_name = ?",
        bind: [request.appName],
        rowMode: "array",
        returnValue: "resultRows",
      });
      const currentVersion: number | null =
        rows.length > 0 && rows[0][0] !== null ? Number(rows[0][0]) : null;

      if (currentVersion !== null && currentVersion >= request.version) {
        checkedApps.add(request.appName);
        return { registered: request.appName, version: currentVersion, migrated: false };
      }

      const prefixed = prefixTables(request.appName, request.schema);
      db.exec(prefixed);

      db.exec({
        sql: "INSERT INTO _meta (app_name, schema_version) VALUES (?, ?) ON CONFLICT(app_name) DO UPDATE SET schema_version = excluded.schema_version",
        bind: [request.appName, request.version],
      });

      checkedApps.add(request.appName);
      return { registered: request.appName, version: request.version, migrated: true };
    }

    case "exec": {
      if (!db) throw new Error("No database open.");
      db.exec(request.sql, { bind: request.params });
      return { executed: true };
    }

    case "query": {
      if (!db) throw new Error("No database open.");
      return db.exec({
        sql: request.sql,
        bind: request.params,
        rowMode: "object",
        returnValue: "resultRows",
      });
    }

    case "close": {
      if (db) {
        db.close();
        db = undefined;
      }
      checkedApps.clear();
      return { closed: true };
    }
  }
}

let queue = Promise.resolve();
self.onmessage = (event: MessageEvent<DBMessage>) => {
  const request = event.data;
  queue = queue.then(async () => {
    const response: DBResponse = { id: request.id };
    try {
      response.result = await handle(request);
    } catch (error) {
      response.error = error instanceof Error ? error.message : String(error);
    }
    self.postMessage(response);
  });
};
