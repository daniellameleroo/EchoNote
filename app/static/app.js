// EchoNote front end: talks to the FastAPI notes API.
const statusEl = document.getElementById("status");
const listEl = document.getElementById("notes-list");

function announce(message) {
  // The status element is an aria-live region, so screen readers read this out.
  statusEl.textContent = message;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

function renderNotes(notes) {
  listEl.innerHTML = "";
  if (notes.length === 0) {
    listEl.innerHTML = "<li>No notes yet.</li>";
    return;
  }
  for (const note of notes) {
    const item = document.createElement("li");
    const heading = document.createElement("h3");
    heading.textContent = note.title;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `${note.course} · ${new Date(note.created_at).toLocaleString()}`;
    const transcript = document.createElement("p");
    transcript.textContent = note.transcript || "(no transcript yet)";
    const del = document.createElement("button");
    del.type = "button";
    del.className = "secondary";
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete note: ${note.title}`);
    del.addEventListener("click", () => deleteNote(note));
    item.append(heading, meta, transcript, del);
    listEl.append(item);
  }
}

async function loadNotes(query = "") {
  const params = query ? `?q=${encodeURIComponent(query)}` : "";
  try {
    renderNotes(await api(`/api/notes${params}`));
  } catch (err) {
    announce(`Could not load notes. ${err.message}`);
  }
}

async function deleteNote(note) {
  try {
    await api(`/api/notes/${note.id}`, { method: "DELETE" });
    announce(`Deleted "${note.title}".`);
    loadNotes(document.getElementById("search").value);
  } catch (err) {
    announce(`Could not delete the note. ${err.message}`);
  }
}

document.getElementById("note-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = {
    title: form.title.value.trim(),
    course: form.course.value.trim() || "General",
    transcript: form.transcript.value,
  };
  try {
    await api("/api/notes", { method: "POST", body: JSON.stringify(data) });
    form.reset();
    announce(`Saved "${data.title}".`);
    loadNotes();
  } catch (err) {
    announce(`Could not save the note. ${err.message}`);
  }
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadNotes(document.getElementById("search").value.trim());
});

// Display settings: text size and high contrast.
let scale = 1;
function setScale(next) {
  scale = Math.min(1.6, Math.max(0.8, next));
  document.documentElement.style.setProperty("--font-scale", scale);
  announce(`Text size ${Math.round(scale * 100)} percent.`);
}
document.getElementById("text-smaller").addEventListener("click", () => setScale(scale - 0.1));
document.getElementById("text-larger").addEventListener("click", () => setScale(scale + 0.1));

const contrastBtn = document.getElementById("contrast-toggle");
contrastBtn.addEventListener("click", () => {
  const on = document.body.classList.toggle("high-contrast");
  contrastBtn.setAttribute("aria-pressed", String(on));
  announce(on ? "High contrast on." : "High contrast off.");
});

loadNotes();
