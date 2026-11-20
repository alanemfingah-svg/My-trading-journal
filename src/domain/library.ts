import { Decimal } from "decimal.js";

import { canonicalize, normalizeDecimal } from "../calculations/decimal";
import type { SqlConnection } from "../database/types";
import { recordChange } from "./change-log";

export class LibraryError extends Error {}

export const BOOK_STATUSES = ["Not started", "Next", "Wish List", "Reading", "Finished"] as const;
export type BookStatus = (typeof BOOK_STATUSES)[number];

export const NOTE_STATUSES = ["📥 Inbox", "🧠 Processing", "✅ Completed", "📌 Pinned", "🗑️ Archived"] as const;
export type NoteStatus = (typeof NOTE_STATUSES)[number];

function decimalOrNull(value: string | null | undefined): string | null {
  if (value == null || value.trim() === "") return null;
  try {
    return normalizeDecimal(value);
  } catch {
    throw new LibraryError("Pages must be a precise number.");
  }
}

export function readingProgress(pages: string | null, pagesRead: string | null): string | null {
  if (pages === null || pagesRead === null) return null;
  const total = new Decimal(pages);
  const read = new Decimal(pagesRead);
  if (!total.isFinite() || !read.isFinite() || total.isZero()) return null;
  return canonicalize(read.dividedBy(total));
}

export async function saveBook(
  connection: SqlConnection,
  input: {
    readonly id?: string;
    readonly name: string;
    readonly status: BookStatus;
    readonly pages?: string | null;
    readonly pagesRead?: string | null;
    readonly authorName?: string | null;
    readonly categoryName?: string | null;
  },
): Promise<string> {
  const name = input.name.trim();
  if (!name) throw new LibraryError("The book needs a name.");
  if (!BOOK_STATUSES.includes(input.status)) throw new LibraryError("That reading status is not in the source model.");
  const pages = decimalOrNull(input.pages);
  const pagesRead = decimalOrNull(input.pagesRead);
  const id = input.id ?? crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const existing = await connection.get("SELECT id FROM books WHERE id = ?", [id]);
    let authorId: string | null = null;
    const authorName = input.authorName?.trim() ?? "";
    if (authorName) {
      const author = await connection.get<{ id: string }>("SELECT id FROM book_authors WHERE name = ?", [authorName]);
      authorId = author?.id ?? crypto.randomUUID();
      if (!author) await connection.run("INSERT INTO book_authors (id, name) VALUES (?, ?)", [authorId, authorName]);
    }
    if (existing) {
      await connection.run("UPDATE books SET name = ?, status = ?, pages = ?, pages_read = ?, author = ? WHERE id = ?", [name, input.status, pages, pagesRead, authorId, id]);
    } else {
      await connection.run("INSERT INTO books (id, name, status, pages, pages_read, author, favorite) VALUES (?, ?, ?, ?, ?, ?, 0)", [id, name, input.status, pages, pagesRead, authorId]);
    }
    const categoryName = input.categoryName?.trim() ?? "";
    if (categoryName) {
      const category = await connection.get<{ id: string }>("SELECT id FROM books_categories WHERE name = ?", [categoryName]);
      const categoryId = category?.id ?? crypto.randomUUID();
      if (!category) await connection.run("INSERT INTO books_categories (id, name) VALUES (?, ?)", [categoryId, categoryName]);
      await connection.run("INSERT OR IGNORE INTO books__categories (source_id, target_id, position) VALUES (?, ?, 0)", [id, categoryId]);
    }
    await recordChange(connection, { entity: "books", entityId: id, operation: existing ? "update" : "create", payload: { name, status: input.status } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof LibraryError) throw error;
    throw new LibraryError("The book was not saved.");
  }
  return id;
}

export type BookRow = {
  readonly id: string;
  readonly name: string;
  readonly status: string | null;
  readonly pages: string | null;
  readonly pagesRead: string | null;
  readonly progress: string | null;
  readonly author: string | null;
};

export async function listBooks(connection: SqlConnection, query = ""): Promise<BookRow[]> {
  const needle = query.trim().toLowerCase();
  const rows = await connection.all<{ id: string; name: string | null; status: string | null; pages: string | null; pages_read: string | null; author: string | null }>(
    `SELECT books.id, books.name, books.status, books.pages, books.pages_read, book_authors.name AS author
     FROM books LEFT JOIN book_authors ON book_authors.id = books.author
     ORDER BY books.name, books.id`,
  );
  return rows
    .map((row) => ({
      id: row.id,
      name: row.name ?? "",
      status: row.status,
      pages: row.pages,
      pagesRead: row.pages_read,
      progress: readingProgress(row.pages, row.pages_read),
      author: row.author,
    }))
    .filter((row) => !needle || `${row.name} ${row.author ?? ""} ${row.status ?? ""}`.toLowerCase().includes(needle));
}

export async function addReadingNote(connection: SqlConnection, bookId: string, quote: string): Promise<string> {
  const text = quote.trim();
  if (!text) throw new LibraryError("The reading note is empty.");
  const book = await connection.get("SELECT id FROM books WHERE id = ?", [bookId]);
  if (!book) throw new LibraryError("The book does not exist.");
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run("INSERT INTO books_quotes (id, quote, favorite) VALUES (?, ?, 0)", [id, text]);
    await connection.run("INSERT INTO books__quotes (source_id, target_id, position) VALUES (?, ?, 0)", [bookId, id]);
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  return id;
}

export async function listReadingNotes(connection: SqlConnection, bookId: string): Promise<{ id: string; quote: string }[]> {
  return connection.all(
    `SELECT books_quotes.id AS id, books_quotes.quote AS quote
     FROM books__quotes JOIN books_quotes ON books_quotes.id = books__quotes.target_id
     WHERE books__quotes.source_id = ? ORDER BY books_quotes.quote`,
    [bookId],
  );
}

export async function deleteBook(connection: SqlConnection, id: string): Promise<void> {
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const notes = await connection.all<{ target_id: string }>("SELECT target_id FROM books__quotes WHERE source_id = ?", [id]);
    await connection.run("DELETE FROM books__quotes WHERE source_id = ?", [id]);
    await connection.run("DELETE FROM books__categories WHERE source_id = ?", [id]);
    for (const note of notes) await connection.run("DELETE FROM books_quotes WHERE id = ?", [note.target_id]);
    const existing = await connection.get("SELECT id FROM books WHERE id = ?", [id]);
    if (!existing) throw new LibraryError("The book does not exist.");
    await connection.run("DELETE FROM books WHERE id = ?", [id]);
    await recordChange(connection, { entity: "books", entityId: id, operation: "delete", payload: { id }, tombstone: true });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof LibraryError) throw error;
    throw new LibraryError("The book was not deleted.");
  }
}

export async function saveResourceItem(
  connection: SqlConnection,
  input: { readonly name: string; readonly url?: string | null; readonly categoryName?: string | null; readonly typeName?: string | null; readonly pinned?: boolean },
): Promise<string> {
  const name = input.name.trim();
  if (!name) throw new LibraryError("The resource needs a name.");
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run(
      "INSERT INTO resources_items (id, name, resource_url, pin, created_time) VALUES (?, ?, ?, ?, ?)",
      [id, name, input.url?.trim() || null, input.pinned ? 1 : 0, new Date().toISOString()],
    );
    const categoryName = input.categoryName?.trim() ?? "";
    if (categoryName) {
      const category = await connection.get<{ id: string }>("SELECT id FROM resources_categories WHERE name = ?", [categoryName]);
      const categoryId = category?.id ?? crypto.randomUUID();
      if (!category) await connection.run("INSERT INTO resources_categories (id, name) VALUES (?, ?)", [categoryId, categoryName]);
      await connection.run("INSERT INTO resources_items__categories (source_id, target_id, position) VALUES (?, ?, 0)", [id, categoryId]);
    }
    const typeName = input.typeName?.trim() ?? "";
    if (typeName) {
      const type = await connection.get<{ id: string }>("SELECT id FROM resources_type WHERE name = ?", [typeName]);
      const typeId = type?.id ?? crypto.randomUUID();
      if (!type) await connection.run("INSERT INTO resources_type (id, name) VALUES (?, ?)", [typeId, typeName]);
      await connection.run("INSERT INTO resources_type__resources (source_id, target_id, position) VALUES (?, ?, 0)", [typeId, id]);
    }
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  return id;
}

export async function listResourceItems(connection: SqlConnection, query = ""): Promise<{ id: string; name: string; url: string | null; pinned: boolean }[]> {
  const needle = query.trim().toLowerCase();
  const rows = await connection.all<{ id: string; name: string | null; resource_url: string | null; pin: number | null }>(
    "SELECT id, name, resource_url, pin FROM resources_items ORDER BY name, id",
  );
  return rows
    .map((row) => ({ id: row.id, name: row.name ?? "", url: row.resource_url, pinned: row.pin === 1 }))
    .filter((row) => !needle || `${row.name} ${row.url ?? ""}`.toLowerCase().includes(needle));
}

export async function saveNote(
  connection: SqlConnection,
  input: { readonly id?: string; readonly title: string; readonly status: NoteStatus; readonly notebookName?: string | null },
): Promise<string> {
  const title = input.title.trim();
  if (!title) throw new LibraryError("The note needs a title.");
  if (!NOTE_STATUSES.includes(input.status)) throw new LibraryError("That note status is not in the source model.");
  const id = input.id ?? crypto.randomUUID();
  const now = new Date().toISOString();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    let notebookId: string | null = null;
    const notebookName = input.notebookName?.trim() ?? "";
    if (notebookName) {
      const notebook = await connection.get<{ id: string }>("SELECT id FROM notebooks WHERE name = ?", [notebookName]);
      notebookId = notebook?.id ?? crypto.randomUUID();
      if (!notebook) await connection.run("INSERT INTO notebooks (id, name) VALUES (?, ?)", [notebookId, notebookName]);
    }
    const existing = await connection.get("SELECT id FROM notes WHERE id = ?", [id]);
    if (existing) {
      await connection.run("UPDATE notes SET title = ?, status = ?, notebook = ?, last_edited_time = ? WHERE id = ?", [title, input.status, notebookId, now, id]);
    } else {
      await connection.run(
        "INSERT INTO notes (id, title, status, notebook, created_time, last_edited_time) VALUES (?, ?, ?, ?, ?, ?)",
        [id, title, input.status, notebookId, now, now],
      );
    }
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof LibraryError) throw error;
    throw new LibraryError("The note was not saved.");
  }
  return id;
}

export async function listNotes(connection: SqlConnection, query = ""): Promise<{ id: string; title: string; status: string | null }[]> {
  const needle = query.trim().toLowerCase();
  const rows = await connection.all<{ id: string; title: string | null; status: string | null }>("SELECT id, title, status FROM notes ORDER BY title, id");
  return rows
    .map((row) => ({ id: row.id, title: row.title ?? "", status: row.status }))
    .filter((row) => !needle || `${row.title} ${row.status ?? ""}`.toLowerCase().includes(needle));
}
