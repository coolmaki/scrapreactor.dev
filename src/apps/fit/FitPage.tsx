import { onSettled } from "solid-js";
import type { DBClient } from "@/shared/db/client";

const FIT_SCHEMA = `
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    notes TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT DEFAULT ''
  );
`;

export default function FitPage(props: { dbClient: DBClient | null }) {
  onSettled(() => {
    if (props.dbClient) {
      props.dbClient.registerTables("fit", FIT_SCHEMA, 1).catch((err: unknown) => {
        console.error("Fit schema registration failed:", err);
      });
    }
  });

  return (
    <div class="module-placeholder" data-module="fit">
      <p class="module-path">/fit</p>
      <h1>Fit</h1>
      <p class="module-lead">A clearer view of your training progress.</p>
      <p>
        This tracker is taking shape. Your sessions live in your account database, ready for the
        next phase.
      </p>
      <div class="module-detail">
        <span>Planned</span>
        <span>Sessions / lifts / progress</span>
      </div>
    </div>
  );
}
