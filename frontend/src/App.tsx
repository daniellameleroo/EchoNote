import { useEffect, useRef, useState } from "react";
import { createNote, deleteNote, getDeadlines, getNotes, summarizeNote, type Deadline, type Note, type NoteInput } from "./api";
import UpcomingDeadlines from "./components/UpcomingDeadlines";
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
  const [pendingDelete, setPendingDelete] = useState<Note | null>(null);
  const deleteTimer = useRef<number | undefined>(undefined);
  const undoButton = useRef<HTMLButtonElement>(null);
  const notesHeading = useRef<HTMLHeadingElement>(null);
  const [summarizingId, setSummarizingId] = useState<number | null>(null);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);

  async function loadNotes(q = "") {
    try {
      setNotes(await getNotes(q));
    } catch (err) {
      setStatus(`Could not load notes. ${(err as Error).message}`);
    }
  }

  // Load notes and deadlines once when the page opens
  useEffect(() => {
    let ignore = false; // stops updates if the page closes before the data arrives
    getNotes()
      .then((data) => { if (!ignore) setNotes(data); })
      .catch((err) => setStatus(`Could not load notes. ${(err as Error).message}`));
    getDeadlines()
      .then((data) => { if (!ignore) setDeadlines(data); })
      .catch(() => {});
    return () => { ignore = true; };
  }, []);

  async function loadDeadlines() {
    try {
      setDeadlines(await getDeadlines());
    } catch {
      // Deadlines are extra; if they fail to load, the rest of the app still works
    }
  }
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

  function handleDelete(note: Note) {
    // Hide the note right away, but wait 6 seconds before really deleting it
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    setPendingDelete(note);
    window.clearTimeout(deleteTimer.current);
    deleteTimer.current = window.setTimeout(async () => {
      await deleteNote(note.id);
      loadDeadlines();
      setPendingDelete(null);
      // If focus was on the Undo button, move it somewhere sensible
      if (document.activeElement === undoButton.current) notesHeading.current?.focus();
    }, 6000);
  }

  function undoDelete() {
    window.clearTimeout(deleteTimer.current);
    setPendingDelete(null);
    loadNotes(search);
    notesHeading.current?.focus();
  }
    async function handleSummarize(note: Note) {
    setSummarizingId(note.id);
    setStatus(`Summarizing "${note.title}"…`);
    try {
      const updated = await summarizeNote(note.id);
      // Replace just this note in the list
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      loadDeadlines();
      setStatus(`Key points ready for "${note.title}".`);
    } catch (err) {
      setStatus(`Could not summarize. ${(err as Error).message}`);
    } finally {
      setSummarizingId(null);
    }
  }

  // Put keyboard focus on Undo right after a delete, so it's one Enter away
  useEffect(() => {
    if (pendingDelete) undoButton.current?.focus();
  }, [pendingDelete]);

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
        <UpcomingDeadlines deadlines={deadlines} />
        <section className="notes" aria-labelledby="notes-heading">
          <div className="notes-top">
            <h2 id="notes-heading" ref={notesHeading} tabIndex={-1}>My notes</h2>            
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
          <NoteList notes={visibleNotes} onDelete={handleDelete} onSummarize={handleSummarize}
            summarizingId={summarizingId} />       
             </section>
      </main>
       {pendingDelete && (
        <div className="undo-bar" role="status">
          <span>Deleted "{pendingDelete.title}".</span>
          <button type="button" ref={undoButton} onClick={undoDelete}>Undo</button>
        </div>
      )}
      <p role="status" aria-live="polite" className="toast">{status}</p>
    </>
  );
}
