import { useState, type FormEvent } from "react";
import type { NoteInput } from "../api";

interface Props {
  onSave: (note: NoteInput) => Promise<void>;
}

export default function NoteForm({ onSave }: Props) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [transcript, setTranscript] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSave({ title: title.trim(), course: course.trim() || "General", transcript });
    setTitle("");
    setCourse("");
    setTranscript("");
  }

  return (
    <details className="new-note">
      <summary>Write a note</summary>
      <form onSubmit={handleSubmit}>
        <div className="field-row">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="course">Course</label>
            <input id="course" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="CIIC 4020" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="transcript">Notes</label>
          <textarea id="transcript" rows={4} value={transcript} onChange={(e) => setTranscript(e.target.value)} />
        </div>
        <button type="submit" className="primary-button">Save note</button>
      </form>
    </details>
  );
}
