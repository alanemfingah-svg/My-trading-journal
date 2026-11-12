const HEX_SECRET = /\b[0-9a-f]{64}\b/gi;

export function redact(value: string): string {
  return value.replace(HEX_SECRET, "[redacted]");
}
