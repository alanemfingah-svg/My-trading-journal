import { Directory, File, Paths } from "expo-file-system";

import {
  importAttachment,
  type AttachmentDirectory,
  type AttachmentResult,
  type AttachmentSource,
} from "./attachments";

export function createPrivateAttachmentDirectory(): AttachmentDirectory {
  const root = new Directory(Paths.document, "attachments");
  if (!root.exists) {
    root.create();
  }
  return {
    async write(relativePath, bytes) {
      const file = fileAt(root, relativePath);
      if (!file.exists) {
        file.create();
      }
      await file.write(bytes);
    },
    async read(relativePath) {
      const file = fileAt(root, relativePath);
      if (!file.exists) {
        return null;
      }
      return file.bytes();
    },
    async remove(relativePath) {
      const file = fileAt(root, relativePath);
      if (file.exists) {
        file.delete();
      }
    },
    async move(fromRelativePath, toRelativePath) {
      const source = fileAt(root, fromRelativePath);
      const target = fileAt(root, toRelativePath);
      await source.move(target);
    },
  };
}

function fileAt(root: Directory, relativePath: string): File {
  const name = relativePath.replace(/^attachments\//, "");
  if (name.includes("/") || name.includes("..")) {
    throw new Error("The attachment path is not inside the private directory.");
  }
  return new File(root, name);
}

export async function importAndroidImage(input: {
  uri: string;
  mimeType: string | null;
  originalFileName: string | null;
  createId: () => string;
  sha256: (bytes: Uint8Array) => Promise<string>;
  key: Uint8Array;
}): Promise<AttachmentResult> {
  const source: AttachmentSource = {
    async read() {
      const selected = new File(input.uri);
      if (!selected.exists) {
        return null;
      }
      return selected.bytes();
    },
  };
  return importAttachment({
    source,
    mimeType: input.mimeType,
    originalFileName: input.originalFileName,
    directory: createPrivateAttachmentDirectory(),
    createId: input.createId,
    sha256: input.sha256,
    key: input.key,
  });
}
