import { DatabaseSync } from "node:sqlite";

import type { SqlConnection, SqlValue } from "./types";

export function openNodeMemoryDatabase(): SqlConnection {
  const database = new DatabaseSync(":memory:");
  return {
    async exec(sql: string) {
      database.exec(sql);
    },
    async get<T extends Record<string, unknown>>(
      sql: string,
      params: readonly SqlValue[] = [],
    ) {
      const row = database.prepare(sql).get(...params);
      return (row as T | undefined) ?? null;
    },
    async all<T extends Record<string, unknown>>(
      sql: string,
      params: readonly SqlValue[] = [],
    ) {
      return database.prepare(sql).all(...params) as T[];
    },
    async run(sql: string, params: readonly SqlValue[] = []) {
      database.prepare(sql).run(...params);
    },
    async close() {
      database.close();
    },
  };
}
