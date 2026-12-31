import type { ProofCommand, ProofResponse, ProofVfs } from "@/shared/db/protocol";

export class ProofClient {
  private readonly worker = new Worker(new URL("./proof.worker.ts", import.meta.url), {
    type: "module",
  });
  private readonly pending = new Map<
    number,
    { resolve: (result: string | Uint8Array) => void; reject: (error: Error) => void }
  >();
  private nextId = 0;
  private stopped = false;

  constructor() {
    this.worker.onmessage = (event: MessageEvent<ProofResponse>) => {
      const { id, result, error } = event.data;
      const pending = this.pending.get(id);
      if (!pending) return;
      this.pending.delete(id);
      if (error) pending.reject(new Error(error));
      else pending.resolve(result!);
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

  private send(request: ProofCommand): Promise<string | Uint8Array> {
    if (this.stopped) return Promise.reject(new Error("The database worker is no longer running."));
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ ...request, id });
    });
  }

  open(vfs: ProofVfs): Promise<string> {
    return this.send({ type: "open", vfs }) as Promise<string>;
  }

  read(): Promise<string> {
    return this.send({ type: "read" }) as Promise<string>;
  }

  save(text: string): Promise<string> {
    return this.send({ type: "save", text }) as Promise<string>;
  }

  close(): Promise<string> {
    return this.send({ type: "close" }) as Promise<string>;
  }

  export(): Promise<Uint8Array> {
    return this.send({ type: "export" }) as Promise<Uint8Array>;
  }

  import(bytes: Uint8Array): Promise<string> {
    return this.send({ type: "import", bytes }) as Promise<string>;
  }

  stop(error = new Error("Database worker interrupted.")): void {
    if (this.stopped) return;
    this.stopped = true;
    this.worker.terminate();
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}
