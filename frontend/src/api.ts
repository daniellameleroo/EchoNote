// Types that match the FastAPI models in app/models.py
export interface Note {
  id: number;
  title: string;
  course: string;
  transcript: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInput {
  title: string;
  course: string;
  transcript: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request failed (${response.status})`);
  }
  return (response.status === 204 ? null : await response.json()) as T;
}

export function getNotes(q = ""): Promise<Note[]> {
  const params = q ? `?q=${encodeURIComponent(q)}` : "";
  return request<Note[]>(`/api/notes${params}`);
}

export function createNote(note: NoteInput): Promise<Note> {
  return request<Note>("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
}

export function deleteNote(id: number): Promise<void> {
  return request<void>(`/api/notes/${id}`, { method: "DELETE" });
}

export async function transcribeClip(audio: Blob): Promise<string> {
  const ext = audio.type.includes("mp4") ? "m4a" : "webm";
  const form = new FormData();
  form.append("audio", audio, `clip.${ext}`);
  const data = await request<{ text: string }>("/api/captions", { method: "POST", body: form });
  return data.text;
}
export function summarizeNote(id: number): Promise<Note> {
  return request<Note>(`/api/notes/${id}/summary`, { method: "POST" });
}

export interface Deadline {
    id: number;
    note_id: number; 
    title: string;
    due_date: string | null;
    course: string;

}
export function getDeadlines(): Promise<Deadline[]> {
    return request<Deadline[]>("/api/deadlines");
}
