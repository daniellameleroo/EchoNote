import type { Note } from "../api";

interface Props {
    notes: Note[];
    onDelete: (note: Note) => void;
}

export default function NoteList({ notes, onDelete }: Props){
    if (notes.length === 0) {
        return <p>No notes yet.</p>
    }
  return (
    <ul className="notes">
      {notes.map((note) => (
        <li key={note.id}>
          <h3>{note.title}</h3>
          <p className="meta">
            {note.course} · {new Date(note.created_at).toLocaleString()}
          </p>
          <p>{note.transcript || "(no transcript yet)"}</p>
          <button type="button" className="secondary" onClick={() => onDelete(note)}
            aria-label={`Delete note: ${note.title}`}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}