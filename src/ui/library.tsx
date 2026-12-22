import { useEffect, useState } from "react";

import { getActiveJournal } from "../database/active-journal";
import { EmptyState, PrimaryButton, ScreenContainer, ScreenHeader, SearchField, SecondaryButton, SectionCard } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { addReadingNote, BOOK_STATUSES, type BookStatus, listBooks, listNotes, listResourceItems, saveBook, saveNote, saveResourceItem, type BookRow } from "../domain/library";

export function LibraryScreen() {
  const [message, setMessage] = useState(() => getActiveJournal() ? "The shelf is empty until you add a book." : "The private database is not open. No sample books are shown.");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<BookStatus>("Not started");
  const [pages, setPages] = useState("");
  const [pagesRead, setPagesRead] = useState("");
  const [note, setNote] = useState("");
  const [resourceName, setResourceName] = useState("");
  const [books, setBooks] = useState<BookRow[]>([]);
  const [resources, setResources] = useState<{ id: string; name: string; url: string | null }[]>([]);
  async function reload() {
    const connection = getActiveJournal();
    if (!connection) return;
    setBooks(await listBooks(connection, query));
    setResources(await listResourceItems(connection, query));
  }
  useEffect(() => {
    // The shelf reads SQLite when the screen opens and when the search changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  async function addBook() {
    const connection = getActiveJournal();
    if (!connection) return;
    try {
      const id = await saveBook(connection, { name, status, pages, pagesRead });
      if (note.trim()) await addReadingNote(connection, id, note);
      setName("");
      setPages("");
      setPagesRead("");
      setNote("");
      setMessage("The book is stored in the private database.");
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The book was not saved.");
    }
  }
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Books and Resources" subtitle="Reading status, pages, and notes stay on this device." />
      <EmptyState title="Shelf" message={message} />
      <SearchField accessibilityLabel="Search books and resources" onChangeText={setQuery} placeholder="Search" value={query} />
      <SearchField accessibilityLabel="Book name" onChangeText={setName} placeholder="Book name" value={name} />
      <SearchField accessibilityLabel="Pages" onChangeText={setPages} placeholder="Pages, optional" value={pages} />
      <SearchField accessibilityLabel="Pages read" onChangeText={setPagesRead} placeholder="Pages read, optional" value={pagesRead} />
      <SearchField accessibilityLabel="Reading note" onChangeText={setNote} placeholder="Reading note, optional" value={note} />
      {BOOK_STATUSES.map((item) => (
        <SecondaryButton key={item} label={item === status ? `Status: ${item}` : item} onPress={() => setStatus(item)} accessibilityLabel={`Set status ${item}`} />
      ))}
      <PrimaryButton label="Save book" onPress={() => { void addBook(); }} />
      {books.length === 0 ? <SupportingText>No book matches this search.</SupportingText> : books.map((book) => (
        <SectionCard key={book.id} title={book.name}>
          <SupportingText>{`${book.status ?? "No status"} · progress ${book.progress ?? "not calculated"}`}</SupportingText>
        </SectionCard>
      ))}
      <SearchField accessibilityLabel="Resource name" onChangeText={setResourceName} placeholder="Resource name" value={resourceName} />
      <PrimaryButton label="Save resource" onPress={() => {
        const connection = getActiveJournal();
        if (!connection || !resourceName.trim()) return;
        void saveResourceItem(connection, { name: resourceName }).then(async () => {
          setResourceName("");
          await reload();
        }).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The resource was not saved."));
      }} />
      {resources.map((item) => <SupportingText key={item.id}>{item.name}</SupportingText>)}
    </ScreenContainer>
  );
}

export function NotebookScreen() {
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<{ id: string; title: string; status: string | null }[]>([]);
  const [message, setMessage] = useState(() => getActiveJournal() ? "Notes start empty." : "The private database is not open. No sample notes are shown.");
  async function reload() {
    const connection = getActiveJournal();
    if (!connection) return;
    setLines(await listNotes(connection, query));
  }
  useEffect(() => {
    // Notes are read from SQLite when the screen opens and when the search changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Notebook" subtitle="Notes are not trade records." />
      <EmptyState title="Notes" message={message} />
      <SearchField accessibilityLabel="Search notes" onChangeText={setQuery} placeholder="Search notes" value={query} />
      <SearchField accessibilityLabel="Note title" onChangeText={setTitle} placeholder="Note title" value={title} />
      <PrimaryButton label="Save note" onPress={() => {
        const connection = getActiveJournal();
        if (!connection) return;
        void saveNote(connection, { title, status: "📥 Inbox" }).then(async () => {
          setTitle("");
          setMessage("The note is stored in the private database.");
          await reload();
        }).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The note was not saved."));
      }} />
      <SecondaryButton label="Archive selected title" onPress={() => {
        const connection = getActiveJournal();
        const current = lines.find((line) => line.title === title);
        if (!connection || !current) return;
        void saveNote(connection, { id: current.id, title: current.title, status: "🗑️ Archived" }).then(() => reload());
      }} />
      {lines.map((line) => <SupportingText key={line.id}>{`${line.title} · ${line.status ?? ""}`}</SupportingText>)}
    </ScreenContainer>
  );
}
