import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { openNodeFileDatabase, openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { addReadingNote, deleteBook, listBooks, listNotes, listReadingNotes, listResourceItems, readingProgress, saveBook, saveNote, saveResourceItem } from "./library";

describe("books and resources", () => {
  it("keeps reading progress, notes, and search after restart", async () => {
    expect(readingProgress(null, "10")).toBeNull();
    expect(readingProgress("0", "0")).toBeNull();
    expect(readingProgress("200", "50")).toBe("0.25");
    const path = join(mkdtempSync(join(tmpdir(), "tmj-library-")), "journal.sqlite");
    const connection = openNodeFileDatabase(path);
    await initializeFoundation(connection);
    const id = await saveBook(connection, { name: "Reminiscences", status: "Reading", pages: "200", pagesRead: "50", authorName: "Lefevre", categoryName: "Markets" });
    await addReadingNote(connection, id, "The tape tells the story.");
    expect(await listReadingNotes(connection, id)).toEqual([{ id: expect.any(String), quote: "The tape tells the story." }]);
    expect((await listBooks(connection, "lefevre"))[0]?.progress).toBe("0.25");
    expect(await listBooks(connection, "absent")).toEqual([]);
    await saveResourceItem(connection, { name: "Treasury", url: "https://www.treasurydirect.gov", categoryName: "Data", typeName: "Site" });
    expect((await listResourceItems(connection, "treasury"))[0]?.url).toBe("https://www.treasurydirect.gov");
    const noteId = await saveNote(connection, { title: "Session plan", status: "📥 Inbox", notebookName: "Desk" });
    await saveNote(connection, { id: noteId, title: "Session plan", status: "🗑️ Archived", notebookName: "Desk" });
    expect((await listNotes(connection, "session"))[0]?.status).toBe("🗑️ Archived");
    await deleteBook(connection, id);
    expect(await listBooks(connection)).toEqual([]);
    await connection.close();
    const reopened = openNodeFileDatabase(path);
    expect(await listResourceItems(reopened)).toHaveLength(1);
    expect(await listNotes(reopened)).toHaveLength(1);
    await reopened.close();
    const empty = openNodeMemoryDatabase();
    await initializeFoundation(empty);
    expect(await listBooks(empty)).toEqual([]);
    await empty.close();
  });
});
