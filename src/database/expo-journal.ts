import * as Crypto from "expo-crypto";
import { Platform } from "react-native";
import { Directory, File } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import {
  defaultDatabaseDirectory,
  openDatabaseAsync,
  type SQLiteDatabase,
} from "expo-sqlite";

import { redact } from "../logging/redact";
import { setActiveJournal } from "./active-journal";
import {
  assertIntegrity,
  initializeFoundation,
  unlockDatabase,
} from "./open-journal";
import type { SqlConnection, SqlValue } from "./types";

const KEY_NAME = "journal.sqlcipher.key";
const DATABASE_NAME = "journal.db";

export type JournalOpenResult =
  | { ok: true; cipherVersion: string }
  | {
      ok: false;
      code: "sqlcipher-unavailable" | "key-rejected" | "integrity-failed";
      message: string;
    };

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function loadOrCreateDatabaseKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_NAME);
  if (existing) {
    return existing;
  }
  const bytes = await Crypto.getRandomBytesAsync(32);
  const key = toHex(bytes);
  await SecureStore.setItemAsync(KEY_NAME, key, {
    requireAuthentication: false,
  });
  return key;
}

function wrap(database: SQLiteDatabase): SqlConnection {
  return {
    async exec(sql: string) {
      await database.execAsync(sql);
    },
    async get<T extends Record<string, unknown>>(
      sql: string,
      params: readonly SqlValue[] = [],
    ) {
      const row = await database.getFirstAsync<T>(sql, ...params);
      return row ?? null;
    },
    async all<T extends Record<string, unknown>>(
      sql: string,
      params: readonly SqlValue[] = [],
    ) {
      return database.getAllAsync<T>(sql, ...params);
    },
    async run(sql: string, params: readonly SqlValue[] = []) {
      await database.runAsync(sql, ...params);
    },
    async close() {
      await database.closeAsync();
    },
  };
}

export async function openProductionJournal(): Promise<JournalOpenResult> {
  setActiveJournal(null);
  let key: string;
  try {
    key = await loadOrCreateDatabaseKey();
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unknown error";
    const message =
      Platform.OS === "web"
        ? "This browser preview cannot store the database key. It is not the Android application. SQLCipher and secure storage were not bypassed, so the private journal stays closed."
        : redact(`The database key could not be stored. ${detail}`);
    return {
      ok: false,
      code: "key-rejected",
      message,
    };
  }

  let databaseFile: File | null = null;
  let databaseExistedBeforeOpen = true;
  try {
    const directory = new Directory(defaultDatabaseDirectory);
    databaseFile = new File(directory, DATABASE_NAME);
    databaseExistedBeforeOpen = databaseFile.exists;
  } catch {
    databaseFile = null;
    databaseExistedBeforeOpen = true;
  }

  let database: SQLiteDatabase;
  try {
    database = await openDatabaseAsync(
      DATABASE_NAME,
      undefined,
      defaultDatabaseDirectory,
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unknown error";
    return {
      ok: false,
      code: "sqlcipher-unavailable",
      message: redact(`The journal database could not be opened. ${detail}`),
    };
  }

  const connection = wrap(database);
  const unlocked = await unlockDatabase({
    connection,
    key,
    databaseExistedBeforeOpen,
    deleteUnverifiedNewFile: async () => {
      if (databaseFile?.exists) {
        databaseFile.delete();
      }
    },
  });
  if (!unlocked.ok) {
    return {
      ok: false,
      code: unlocked.code,
      message: redact(unlocked.message),
    };
  }

  try {
    await initializeFoundation(connection);
    await assertIntegrity(connection);
  } catch (error) {
    await connection.close();
    const detail = error instanceof Error ? error.message : "unknown error";
    return {
      ok: false,
      code: "integrity-failed",
      message: redact(
        `The encrypted database failed its integrity check and was left in place. ${detail}`,
      ),
    };
  }

  setActiveJournal(connection);
  return { ok: true, cipherVersion: unlocked.cipherVersion };
}
