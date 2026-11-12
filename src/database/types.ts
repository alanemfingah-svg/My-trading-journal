export type SqlValue = string | number | null;

export interface SqlConnection {
  exec(sql: string): Promise<void>;
  get<T extends Record<string, unknown>>(
    sql: string,
    params?: readonly SqlValue[],
  ): Promise<T | null>;
  all<T extends Record<string, unknown>>(
    sql: string,
    params?: readonly SqlValue[],
  ): Promise<T[]>;
  run(sql: string, params?: readonly SqlValue[]): Promise<void>;
  close(): Promise<void>;
}

export type UnlockSuccess = {
  ok: true;
  cipherVersion: string;
};

export type UnlockFailure = {
  ok: false;
  code:
    | "sqlcipher-unavailable"
    | "key-rejected"
    | "integrity-failed";
  message: string;
};

export type UnlockResult = UnlockSuccess | UnlockFailure;
