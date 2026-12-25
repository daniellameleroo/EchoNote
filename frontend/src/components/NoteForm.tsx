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
        <section aria-labelledby="new-note-heading">
            <h2 id="new-note-heading"> New Note</h2>
            <form onSubmit={handleSubmit}>
                <label htmlFor="title">Title</label>
                <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />

                <label htmlFor="course">Course</label>
                <input id="course" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="eg. CIIC 4020" />

                <label htmlFor="transcript">Transcript</label>
                <textarea id="transcript" rows={5} value={transcript} onChange={(e) => setTranscript(e.target.value)} />

        <button type="submit">Save note</button>
                   
            </form>
        </section>
    )
}



