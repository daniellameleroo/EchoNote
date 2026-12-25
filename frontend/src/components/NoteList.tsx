import type { Note } from "../api";

interface Props {
  notes: Note[];
  onDelete: (note: Note) => void;
  onSummarize: (note: Note) => void;
  summarizingId: number | null;
}

export default function NoteList({ notes, onDelete, onSummarize, summarizingId }: Props) {
  if (notes.length === 0) {
    return (
      <p className="empty">
        Nothing here yet. Save your captions after class, or write a note yourself.
      </p>
    );
  }

  return (
    <ul className="note-list">
      {notes.map((note) => {
        const isSummarizing = summarizingId === note.id;
        const keyPoints = note.summary ? note.summary.split("\n") : [];
        return (
          <li key={note.id} className="note">
            <p className="note-meta">
              <span className="note-course">{note.course}</span>
              <time dateTime={note.created_at}>
                {new Date(note.created_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
              </time>
            </p>
            <h3>{note.title}</h3>

            {keyPoints.length > 0 ? (
              <div className="key-points">
                <h4>Key points</h4>
                <ul>
                  {keyPoints.map((point, i) => <li key={i}>{point}</li>)}
                </ul>
              </div>
            ) : (
              <p className="note-text">{note.transcript || "No text yet."}</p>
            )}

            <div className="note-actions">
              {keyPoints.length === 0 && note.transcript.trim() && (
                <button type="button" className="small-button" onClick={() => onSummarize(note)}
                  disabled={isSummarizing} aria-busy={isSummarizing}>
                  {isSummarizing ? "Summarizing…" : "Summarize"}
                </button>
              )}
              <button type="button" className="small-button" onClick={() => onDelete(note)}
                aria-label={`Delete note: ${note.title}`}>
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}