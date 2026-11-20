import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { createFinanceAccount, addFinanceMovement } from "../domain/finance-repository";
import { saveBook } from "../domain/library";
import type { AttachmentDirectory } from "../storage/attachments";
import { openArchive, sealArchive } from "./archive";
import { decodeSnapshot, encodeSnapshot, exportJournalSnapshot, restoreJournalSnapshot } from "./snapshot";

function memoryDirectory(files: Map<string, Uint8Array>): AttachmentDirectory {
  return {
    async write(relativePath, bytes) {
      files.set(relativePath, bytes);
    },
    async read(relativePath) {
      return files.get(relativePath) ?? null;
    },
    async remove(relativePath) {
      files.delete(relativePath);
    },
    async move(fromRelativePath, toRelativePath) {
      const bytes = files.get(fromRelativePath);
      if (!bytes) throw new Error("missing");
      files.set(toRelativePath, bytes);
      files.delete(fromRelativePath);
    },
  };
}

describe("journal snapshot", () => {
  it("restores books, both sides of a transfer, and attachment bytes, and writes nothing when the snapshot is incompatible", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const files = new Map<string, Uint8Array>();
    const directory = memoryDirectory(files);
    await saveBook(connection, { name: "The book", status: "Reading", pages: "200", pagesRead: "50" });
    const cash = await createFinanceAccount(connection, { name: "Cash", currency: "USD", initialAmount: "100" });
    const bank = await createFinanceAccount(connection, { name: "Bank", currency: "USD", initialAmount: "0" });
    await addFinanceMovement(connection, { kind: "transfer", accountId: cash, toAccountId: bank, amount: "40", name: "Move", date: "2026-11-20" });
    await connection.run(
      "INSERT INTO attachment (id, relative_path, original_file_name, mime_type, byte_size, sha256, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ["file-1", "attachments/file-1.png", "chart.png", "image/png", 4, "abcd", "2026-11-20T00:00:00.000Z"],
    );
    files.set("attachments/file-1.png", new Uint8Array([1, 2, 3, 4]));

    const snapshot = await exportJournalSnapshot(connection, directory);
    expect(snapshot.counts.books).toBe(1);
    expect(snapshot.counts.finance_transfers).toBe(1);
    expect(snapshot.files[0]?.hex).not.toBeNull();
    const archive = sealArchive("correct horse", encodeSnapshot(snapshot), (size) => new Uint8Array(size).fill(9));
    expect(JSON.stringify(archive)).not.toContain("correct horse");

    await connection.run("DELETE FROM books__categories");
    await connection.run("DELETE FROM books");
    await connection.run("DELETE FROM finance_transfers");
    files.set("attachments/file-1.png", new Uint8Array([9]));

    const opened = decodeSnapshot(openArchive("correct horse", archive));
    await restoreJournalSnapshot(connection, opened, directory);
    const book = await connection.get<{ name: string }>("SELECT name FROM books");
    const transfer = await connection.get<{ amount: string }>("SELECT amount FROM finance_transfers");
    expect(book?.name).toBe("The book");
    expect(transfer?.amount).toBe("40");
    expect(files.get("attachments/file-1.png")).toEqual(new Uint8Array([1, 2, 3, 4]));

    const broken = { ...opened, schemaVersions: ["not-this-journal"] };
    await expect(restoreJournalSnapshot(connection, broken, directory)).rejects.toThrow(/does not match/);
    expect((await connection.get<{ name: string }>("SELECT name FROM books"))?.name).toBe("The book");

    const invalid = {
      ...opened,
      tables: opened.tables.map((table) => table.name === "books"
        ? { ...table, rows: table.rows.map((row) => row.map((value, index) => table.columns[index] === "status" ? "Nope" : value)) }
        : table),
    };
    await expect(restoreJournalSnapshot(connection, invalid, directory)).rejects.toThrow();
    expect((await connection.get<{ name: string }>("SELECT name FROM books"))?.name).toBe("The book");
    await connection.close();
  });
});
