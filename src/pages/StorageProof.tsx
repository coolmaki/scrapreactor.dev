import { createSignal, onSettled } from "solid-js";
import { ProofClient } from "@/shared/db/proof-client";
import type { ProofVfs } from "@/shared/db/protocol";
import type { Navigate } from "@/shared/navigation";

function acquireTabLock(): Promise<() => void> {
  if (!navigator.locks) {
    return Promise.reject(
      new Error("Web Locks are unavailable; safe single-tab access cannot be guaranteed."),
    );
  }
  return new Promise((resolve, reject) => {
    void navigator.locks
      .request("scrapreactor-dev-database", { ifAvailable: true }, async (lock) => {
        if (!lock) {
          reject(new Error("Database is open in another tab. Close that tab before editing here."));
          return;
        }
        await new Promise<void>((release) => resolve(release));
      })
      .catch(reject);
  });
}

export default function StorageProof(props: { onNavigate: Navigate }) {
  const [vfs, setVfs] = createSignal<ProofVfs>("opfs-sahpool");
  const [note, setNote] = createSignal("");
  const [imported, setImported] = createSignal("(none)");
  const [status, setStatus] = createSignal("Opening database…");
  const [ready, setReady] = createSignal(false);
  let client: ProofClient | undefined;
  let opened = false;
  let releaseTabLock: (() => void) | undefined;

  async function connect(target: ProofVfs) {
    releaseTabLock ??= await acquireTabLock();
    client = new ProofClient();
    const version = await client.open(target);
    setNote(await client.read());
    opened = true;
    setReady(true);
    setStatus(`SQLite ${version} · ${target} ready`);
  }

  async function run(operation: () => Promise<void>) {
    setReady(false);
    try {
      await operation();
    } catch (error) {
      if (client && !client.active) {
        client = undefined;
        opened = false;
      }
      setStatus(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setReady(opened);
    }
  }

  onSettled(() => {
    void connect(vfs()).catch((error: unknown) => {
      client?.stop();
      client = undefined;
      opened = false;
      setStatus(`Error: ${error instanceof Error ? error.message : String(error)}`);
    });
    return () => {
      client?.stop();
      opened = false;
      releaseTabLock?.();
    };
  });

  return (
    <main class="proof-page">
      <a href="/tools" onClick={(event) => props.onNavigate(event, "/tools")}>
        Back to tools
      </a>
      <h1>scrapreactor.dev</h1>
      <h2>Phase 1 — storage proof</h2>
      <p>
        Compare SQLite WASM/OPFS backends before choosing a VFS. Each backend uses its own test
        file.
      </p>
      <label for="vfs">OPFS VFS</label>{" "}
      <select
        id="vfs"
        value={vfs()}
        disabled={!ready()}
        onChange={(event) => {
          const next = event.currentTarget.value as ProofVfs;
          void run(async () => {
            client?.stop();
            client = undefined;
            opened = false;
            setVfs(next);
            setImported("(none)");
            await connect(next);
          });
        }}
      >
        <option value="opfs-sahpool">SAH pool (no isolation required)</option>
        <option value="opfs">OPFS (requires COOP/COEP)</option>
      </select>
      <p id="storage-status" role="status">
        {status()}
      </p>
      <label for="note">Stored note</label>
      <div>
        <textarea
          id="note"
          value={note()}
          disabled={!ready()}
          onInput={(event) => setNote(event.currentTarget.value)}
        />
      </div>
      <button
        disabled={!ready()}
        onClick={() =>
          void run(async () => {
            await client!.save(note());
            setStatus("Saved to OPFS");
          })
        }
      >
        Save
      </button>{" "}
      <button
        disabled={!ready()}
        onClick={() =>
          void run(async () => {
            setNote(await client!.read());
            setStatus("Read from SQLite");
          })
        }
      >
        Read from SQLite
      </button>{" "}
      <button
        disabled={!ready()}
        onClick={() =>
          void run(async () => {
            await client!.close();
            opened = false;
            const version = await client!.open(vfs());
            setNote(await client!.read());
            opened = true;
            setStatus(`SQLite ${version} · reopened after close`);
          })
        }
      >
        Close and reopen
      </button>{" "}
      <button
        disabled={!ready()}
        onClick={() =>
          void run(async () => {
            client!.stop();
            client = undefined;
            opened = false;
            await connect(vfs());
            setStatus("Reopened after worker interruption");
          })
        }
      >
        Interrupt worker and reopen
      </button>
      <div>
        <button
          disabled={!ready()}
          onClick={() =>
            void run(async () => {
              const bytes = await client!.export();
              const url = URL.createObjectURL(
                new Blob([new Uint8Array(bytes)], { type: "application/x-sqlite3" }),
              );
              const link = document.createElement("a");
              link.href = url;
              link.download = `storage-proof-${vfs()}.sqlite3`;
              link.click();
              setTimeout(() => URL.revokeObjectURL(url), 60_000);
              setStatus(`Exported ${bytes.byteLength} bytes`);
            })
          }
        >
          Export SQLite
        </button>
      </div>
      <label for="import-file">Import exported SQLite into a separate test file</label>{" "}
      <input
        id="import-file"
        type="file"
        accept=".sqlite3,.sqlite,.db,application/x-sqlite3"
        disabled={!ready()}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (!file) return;
          void run(async () => {
            const value = await client!.import(new Uint8Array(await file.arrayBuffer()));
            setImported(value);
            setStatus("Imported SQLite file passed integrity_check");
          });
          event.currentTarget.value = "";
        }}
      />
      <p>
        Imported note: <output aria-label="Imported note">{imported()}</output>
      </p>
    </main>
  );
}
