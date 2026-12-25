import { useEffect, useState } from "react";
import { createNote, deleteNote, getNotes, type Note, type NoteInput } from "./api";
import NoteForm from "./components/NoteForm";
import NoteList from "./components/NoteList";
import LiveCaptions from "./components/LiveCaptions";


export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  async function loadNotes(q = "") {
    try {
      setNotes(await getNotes(q));
    } catch (err) {
      setStatus(`Could not load notes. ${(err as Error).message}`);
    }
  }

  useEffect(() => {
    loadNotes();
  }, []); // [] = run once when the page loads

  async function handleSave(note: NoteInput) {
    await createNote(note);
    setStatus(`Saved "${note.title}".`);
    loadNotes(search);
  }

  async function handleDelete(note: Note) {
    await deleteNote(note.id);
    setStatus(`Deleted "${note.title}".`);
    loadNotes(search);
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header>
        <h1>EchoNote</h1>
        <p className="tagline">Lecture captions and notes for Deaf and hard-of-hearing students</p>
      </header>

      <main id="main">
        <LiveCaptions
          onStatus={setStatus}
          onSaveAsNote={(text) =>
            handleSave({
              title: `Lecture ${new Date().toLocaleDateString()}`,
              course: "General",
              transcript: text,
            })
          }
        />
        <NoteForm onSave={handleSave} />

        <section aria-labelledby="notes-heading">
          <h2 id="notes-heading">My notes</h2>
          <form role="search" onSubmit={(e) => { e.preventDefault(); loadNotes(search.trim()); }}>
            <label htmlFor="search">Search notes</label>
            <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="submit">Search</button>
          </form>
          <NoteList notes={notes} onDelete={handleDelete} />
        </section>

        {/* Screen readers announce changes to this element */}
        <p role="status" aria-live="polite" className="status">{status}</p>
      </main>
    </>
  );
}