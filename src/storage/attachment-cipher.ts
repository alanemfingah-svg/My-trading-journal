import { gcm } from "@noble/ciphers/aes.js";
import { randomBytes } from "@noble/ciphers/utils.js";

const MAGIC = [0x54, 0x4d, 0x4a, 0x31] as const;
const VERSION = 1;
const NONCE_LENGTH = 12;
const HEADER_LENGTH = 4 + 1 + NONCE_LENGTH;

export type OpenFailure = "unknown-format" | "truncated" | "invalid-key" | "authentication-failed";

export function isSealedAttachment(bytes: Uint8Array): boolean {
  return bytes.byteLength >= HEADER_LENGTH && MAGIC.every((byte, index) => bytes[index] === byte);
}

export function sealAttachment(input: {
  plaintext: Uint8Array;
  key: Uint8Array;
  attachmentId: string;
  nonce?: Uint8Array;
}): Uint8Array {
  if (input.key.byteLength !== 32) {
    throw new Error("The attachment key must be 32 bytes.");
  }
  const nonce = input.nonce ?? randomBytes(NONCE_LENGTH);
  if (nonce.byteLength !== NONCE_LENGTH) {
    throw new Error("The attachment nonce must be 12 bytes.");
  }
  const cipher = gcm(input.key, nonce, aad(input.attachmentId));
  const sealed = cipher.encrypt(input.plaintext);
  const container = new Uint8Array(HEADER_LENGTH + sealed.byteLength);
  container.set(MAGIC, 0);
  container[4] = VERSION;
  container.set(nonce, 5);
  container.set(sealed, HEADER_LENGTH);
  return container;
}

export function openAttachment(input: {
  container: Uint8Array;
  key: Uint8Array;
  attachmentId: string;
}): { ok: true; plaintext: Uint8Array } | { ok: false; code: OpenFailure } {
  if (input.key.byteLength !== 32) {
    return { ok: false, code: "invalid-key" };
  }
  if (input.container.byteLength < HEADER_LENGTH + 16) {
    return { ok: false, code: "truncated" };
  }
  if (!isSealedAttachment(input.container)) {
    return { ok: false, code: "unknown-format" };
  }
  if (input.container[4] !== VERSION) {
    return { ok: false, code: "unknown-format" };
  }
  const nonce = input.container.slice(5, HEADER_LENGTH);
  const sealed = input.container.slice(HEADER_LENGTH);
  try {
    const plaintext = gcm(input.key, nonce, aad(input.attachmentId)).decrypt(sealed);
    return { ok: true, plaintext };
  } catch {
    return { ok: false, code: "authentication-failed" };
  }
}

function aad(attachmentId: string): Uint8Array {
  return new TextEncoder().encode(`tmj-attachment:${attachmentId}`);
}
