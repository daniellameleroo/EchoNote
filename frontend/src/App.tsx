import { useEffect, useState } from "react";
import { createNote, deleteNote, getNotes, type Note, type NoteInput } from "./api";
import DisplaySettings from "./components/DisplaySettings";
import LiveCaptions from "./components/LiveCaptions";
import Logo from "./components/Logo";
import NoteForm from "./components/NoteForm";
import NoteList from "./components/NoteList";

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("All");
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
  }, []);

  // Hide the status message after a few seconds
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  async function handleSave(note: NoteInput) {
    try {
      await createNote(note);
      setStatus(`Saved "${note.title}".`);
      loadNotes(search);
    } catch (err) {
      setStatus(`Could not save the note. ${(err as Error).message}`);
    }
  }

  async function handleDelete(note: Note) {
    await deleteNote(note.id);
    setStatus(`Deleted "${note.title}".`);
    loadNotes(search);
  }

  const courses = ["All", ...new Set(notes.map((n) => n.course))];
  const visibleNotes = course === "All" ? notes : notes.filter((n) => n.course === course);

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="topbar">
        <div className="brand">
          <Logo />
          <span className="brand-name">EchoNote</span>
        </div>
        <DisplaySettings onStatus={setStatus} />
      </header>

      <main id="main" className="page">
        <h1 className="greeting">Ready for class?</h1>

        <LiveCaptions
          onStatus={setStatus}
          onSaveAsNote={(text) =>
            handleSave({ title: `Lecture on ${new Date().toLocaleDateString()}`, course: "General", transcript: text })
          }
        />

        <section className="notes" aria-labelledby="notes-heading">
          <div className="notes-top">
            <h2 id="notes-heading">My notes</h2>
            <form role="search" className="search" onSubmit={(e) => { e.preventDefault(); loadNotes(search.trim()); }}>
              <label htmlFor="search" className="visually-hidden">Search notes</label>
              <input id="search" type="search" placeholder="Search your notes" value={search}
                onChange={(e) => setSearch(e.target.value)} />
              <button type="submit" className="secondary-button">Search</button>
            </form>
          </div>

          {courses.length > 2 && (
            <div className="course-filter" role="group" aria-label="Filter by course">
              {courses.map((c) => (
                <button key={c} type="button" aria-pressed={course === c} onClick={() => setCourse(c)}>
                  {c}
                </button>
              ))}
            </div>
          )}

          <NoteForm onSave={handleSave} />
          <NoteList notes={visibleNotes} onDelete={handleDelete} />
        </section>
      </main>

      <p role="status" aria-live="polite" className="toast">{status}</p>
    </>
  );
}
