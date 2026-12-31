import type { BindingSpec } from "@sqlite.org/sqlite-wasm";

export type DBRequest =
  | { type: "open"; username: string }
  | { type: "register"; appName: string; schema: string; version: number }
  | { type: "exec"; sql: string; params?: BindingSpec }
  | { type: "query"; sql: string; params?: BindingSpec }
  | { type: "close" };

export type DBMessage = DBRequest & { id: number };

export type DBResponse = {
  id: number;
  result?: unknown;
  error?: string;
};
