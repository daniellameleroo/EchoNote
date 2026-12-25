import type { Note } from "../api";

interface Props {
  notes: Note[];
  onDelete: (note: Note) => void;
}

export default function NoteList({ notes, onDelete }: Props) {
  if (notes.length === 0) {
    return (
      <p className="empty">
        Nothing here yet. Save your captions after class, or write a note yourself.
      </p>
    );
  }

  return (
    <ul className="note-list">
      {notes.map((note) => (
        <li key={note.id} className="note">
          <p className="note-meta">
            <span className="note-course">{note.course}</span>
            <time dateTime={note.created_at}>
              {new Date(note.created_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
            </time>
          </p>
          <h3>{note.title}</h3>
          <p className="note-text">{note.transcript || "No text yet."}</p>
          <button type="button" className="text-button small" onClick={() => onDelete(note)}
            aria-label={`Delete note: ${note.title}`}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
