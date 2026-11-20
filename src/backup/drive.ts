export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

export type DriveTransfer =
  | { readonly transferred: false; readonly missing: string; readonly message: string }
  | { readonly transferred: true; readonly fileId: string };

export type DriveReadiness =
  | { readonly ready: false; readonly missing: string; readonly message: string }
  | { readonly ready: true; readonly message: string };

export function inspectDriveConfig(input: { readonly clientId?: string | null; readonly accessToken?: string | null }): DriveReadiness {
  const clientId = input.clientId?.trim() ?? "";
  const accessToken = input.accessToken?.trim() ?? "";
  if (!clientId) {
    return {
      ready: false,
      missing: "GOOGLE_OAUTH_CLIENT_ID",
      message: "Google Drive backup did not run. GOOGLE_OAUTH_CLIENT_ID is absent, so no file was uploaded.",
    };
  }
  if (!accessToken) {
    return {
      ready: false,
      missing: "GOOGLE_OAUTH_ACCESS_TOKEN",
      message: "The Google OAuth client id is present, but there is no access token. Nothing was uploaded.",
    };
  }
  return { ready: true, message: "Drive credentials are present." };
}

export async function transferEncryptedBackup(input: {
  readonly clientId?: string | null;
  readonly accessToken?: string | null;
  readonly fileName: string;
  readonly bytes: Uint8Array;
  readonly fetchImpl?: typeof fetch;
}): Promise<DriveTransfer> {
  const ready = inspectDriveConfig(input);
  if (!ready.ready) return { transferred: false, missing: ready.missing, message: ready.message };
  const token = input.accessToken?.trim() ?? "";
  const boundary = `tmj-${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name: input.fileName, mimeType: "application/octet-stream" });
  const head = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const body = new Uint8Array(head.length + input.bytes.byteLength + tail.length);
  body.set(new TextEncoder().encode(head), 0);
  body.set(input.bytes, head.length);
  body.set(new TextEncoder().encode(tail), head.length + input.bytes.byteLength);
  const response = await (input.fetchImpl ?? fetch)("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });
  if (!response.ok) {
    return { transferred: false, missing: "drive-upload", message: `Google Drive refused the upload (${response.status}). Nothing was recorded as a completed backup.` };
  }
  const payload = await response.json() as { id?: string };
  if (!payload.id) {
    return { transferred: false, missing: "drive-upload", message: "Google Drive did not return a file id. The backup is not marked complete." };
  }
  return { transferred: true, fileId: payload.id };
}
