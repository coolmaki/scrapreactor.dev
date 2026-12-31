import type { BindingSpec } from "@sqlite.org/sqlite-wasm";
import type { DBRequest, DBResponse } from "@/shared/db/protocol";

export class DBClient {
  private readonly worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  private readonly pending = new Map<
    number,
    { resolve: (result: unknown) => void; reject: (error: Error) => void }
  >();
  private nextId = 0;
  private stopped = false;

  constructor() {
    this.worker.onmessage = (event: MessageEvent<DBResponse>) => {
      const { id, result, error } = event.data;
      const pending = this.pending.get(id);
      if (!pending) return;
      this.pending.delete(id);
      if (error) pending.reject(new Error(error));
      else pending.resolve(result);
    };
    this.worker.onerror = (event) => {
      this.stop(new Error(event.message || "The database worker failed."));
    };
    this.worker.onmessageerror = () =>
      this.stop(new Error("The database worker sent an unreadable response."));
  }

  get active(): boolean {
    return !this.stopped;
  }

  private send(request: DBRequest): Promise<unknown> {
    if (this.stopped) return Promise.reject(new Error("The database worker is no longer running."));
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ ...request, id });
    });
  }

  open(username: string): Promise<unknown> {
    return this.send({ type: "open", username });
  }

  registerTables(appName: string, schema: string, version: number): Promise<unknown> {
    return this.send({ type: "register", appName, schema, version });
  }

  exec(sql: string, params?: BindingSpec): Promise<unknown> {
    return this.send({ type: "exec", sql, params });
  }

  query<T = Record<string, unknown>>(sql: string, params?: BindingSpec): Promise<T[]> {
    return this.send({ type: "query", sql, params }) as Promise<T[]>;
  }

  close(): Promise<unknown> {
    return this.send({ type: "close" });
  }

  stop(error = new Error("Database worker interrupted.")): void {
    if (this.stopped) return;
    this.stopped = true;
    this.worker.terminate();
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}
