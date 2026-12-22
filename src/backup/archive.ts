import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";

import { BACKUP_KDF_ITERATIONS, deriveBackupKey, openAesGcm, sealAesGcm } from "./candidate-cipher";

export const LOCAL_EXPORT_LABEL = "Local export. This file was not uploaded to Google Drive.";

export type EncryptedArchive = {
  readonly format: "tmj-backup-1";
  readonly kdf: "PBKDF2-SHA256";
  readonly iterations: number;
  readonly saltHex: string;
  readonly nonceHex: string;
  readonly ciphertextHex: string;
  readonly contentSha256: string;
};

export function sealArchive(passphrase: string, plaintext: Uint8Array, random: (size: number) => Uint8Array = (size) => crypto.getRandomValues(new Uint8Array(size))): EncryptedArchive {
  if (passphrase.trim().length < 8) {
    throw new Error("The recovery passphrase needs at least 8 characters. It is not stored in the archive.");
  }
  const salt = random(16);
  const nonce = random(12);
  const key = deriveBackupKey(passphrase, salt, BACKUP_KDF_ITERATIONS);
  const ciphertext = sealAesGcm(key, nonce, plaintext);
  return {
    format: "tmj-backup-1",
    kdf: "PBKDF2-SHA256",
    iterations: BACKUP_KDF_ITERATIONS,
    saltHex: bytesToHex(salt),
    nonceHex: bytesToHex(nonce),
    ciphertextHex: bytesToHex(ciphertext),
    contentSha256: bytesToHex(sha256(plaintext)),
  };
}

export function openArchive(passphrase: string, archive: EncryptedArchive): Uint8Array {
  if (archive.format !== "tmj-backup-1" || archive.kdf !== "PBKDF2-SHA256") {
    throw new Error("This archive is not a compatible journal backup.");
  }
  const key = deriveBackupKey(passphrase, hexToBytes(archive.saltHex), archive.iterations);
  const plaintext = openAesGcm(key, hexToBytes(archive.nonceHex), hexToBytes(archive.ciphertextHex));
  if (bytesToHex(sha256(plaintext)) !== archive.contentSha256) {
    throw new Error("The archive fingerprint does not match. Current data was not replaced.");
  }
  return plaintext;
}
