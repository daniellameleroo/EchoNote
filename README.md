# EchoNote

Real-time lecture captions and smart notes for Deaf and hard-of-hearing students, built with Python and FastAPI.

EchoNote started as a native iOS app (Swift). This is a rebuild as an accessible web app, so it works in any browser on any device.

## Features

| Feature | Status |
|---|---|
| Saved notes: create, search, organize by course | ✅ Done |
| Accessible UI: screen-reader announcements, keyboard navigation, text size, high contrast | ✅ Done |
| Live captions: speech-to-text with the OpenAI API | 🚧 Next |
| AI summaries: key points from each lecture | ⏳ Planned |
| Deadline alerts: due dates detected in lectures | ⏳ Planned |

## Tech stack

- **Backend:** Python, FastAPI, SQLModel (SQLAlchemy + Pydantic), SQLite
- **Frontend:** HTML, CSS, and vanilla JavaScript, built to WCAG 2.1 AA
- **AI:** OpenAI API (speech-to-text and summaries)
- **Testing:** pytest with an in-memory test database

## Project structure

```
app/
  main.py          FastAPI app and startup
  db.py            database connection
  models.py        Note table and API schemas
  routers/notes.py notes API (create, list, search, update, delete)
  static/          accessible web interface
tests/             pytest tests
```

## Run it locally

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # add your OpenAI key (needed for captions later)
uvicorn app.main:app --reload
```

Open http://localhost:8000 for the app, or http://localhost:8000/docs for the interactive API docs.

## Run the tests

```bash
pytest
```

## API

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/notes` | Create a note |
| GET | `/api/notes?course=&q=` | List notes, filter by course, search text |
| GET | `/api/notes/{id}` | Get one note |
| PATCH | `/api/notes/{id}` | Update some fields of a note |
| DELETE | `/api/notes/{id}` | Delete a note |

## Accessibility

- Status messages are announced to screen readers through an `aria-live` region
- Every control works with the keyboard and has a visible focus outline
- Text size controls (80–160%) and a high-contrast mode
- Semantic HTML: labeled form fields, landmarks, and a skip link

## Author

Daniella Melero Pereira · [LinkedIn](https://linkedin.com/in/daniellamelero) · [GitHub](https://github.com/daniellameleroo)
