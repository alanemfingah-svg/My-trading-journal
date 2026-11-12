import { gcm } from "@noble/ciphers/aes.js";
import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";

export const BACKUP_KDF_ITERATIONS = 600_000;

export function deriveBackupKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Uint8Array {
  return pbkdf2(sha256, password, salt, { c: iterations, dkLen: 32 });
}

export function sealAesGcm(
  key: Uint8Array,
  nonce: Uint8Array,
  plaintext: Uint8Array,
): Uint8Array {
  return gcm(key, nonce).encrypt(plaintext);
}

export function openAesGcm(
  key: Uint8Array,
  nonce: Uint8Array,
  payload: Uint8Array,
): Uint8Array {
  return gcm(key, nonce).decrypt(payload);
}
