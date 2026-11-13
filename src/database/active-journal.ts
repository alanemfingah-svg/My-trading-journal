import type { SqlConnection } from "./types";

let active: SqlConnection | null = null;

export function setActiveJournal(connection: SqlConnection | null): void {
  active = connection;
}

export function getActiveJournal(): SqlConnection | null {
  return active;
}
