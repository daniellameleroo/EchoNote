<p align="center">
  <img src="docs/logo.png" alt="EchoNote logo" width="160">
</p>

# EchoNote

**Live lecture captions, AI key points, and deadline reminders for Deaf and hard-of-hearing students.**

EchoNote listens to a lecture, shows captions a few seconds after the professor speaks, and turns the transcript into study notes: the key points of the class and any exams or assignments that were mentioned, with real dates.

![EchoNote showing live captions, upcoming deadlines, and notes](docs/screenshoot.png)

## Features

- **Live captions:** speech-to-text with the OpenAI API, shown on a notebook-style page; the newest line is highlighted so it's easy to find your place
- **AI key points:** one click turns a lecture transcript into 3–5 key points
- **Deadline detection:** finds exams and assignments mentioned in class ("Exam 2 is next Friday"), converts them to real dates, and lists them under *Coming up*
- **Notes:** save captions as notes, write your own, search them, and filter by course
- **Undo instead of "Are you sure?":** deleting a note can be undone for 6 seconds

## Accessibility

Accessibility is the core of EchoNote, not an add-on. It targets **WCAG 2.1 AA**.

- **Screen readers:** captions use `role="log"` with `aria-live="polite"`, so new lines are announced without interrupting; status messages are announced the same way
- **Keyboard:** everything works without a mouse; visible focus outlines; a skip link; after a delete, focus moves to the Undo button and then back to the list so it's never lost
- **Low vision:** text size controls (80–160%), a high-contrast mode, and the **Atkinson Hyperlegible** typeface, designed by the Braille Institute for low-vision readers
- **Color and contrast:** every text color passes 4.5:1, and status is never shown by color alone
- **Motion:** animations are turned off for users who set *reduce motion*
- **Automated testing:** components are checked with **axe-core** on every test run

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI, SQLModel (SQLAlchemy + Pydantic), SQLite |
| AI | OpenAI API: `gpt-4o-mini-transcribe` for captions, `gpt-4o-mini` for key points and deadlines |
| Testing | pytest (20 backend tests), Vitest + React Testing Library + axe-core (8 accessibility tests), ESLint |

## How it works

```
Browser (React)                     FastAPI                          OpenAI
---------------                     -------                          ------
Microphone -> 4-second clips  -->   POST /api/captions        -->    speech-to-text
Captions on screen            <--   text
"Summarize"                   -->   POST /api/notes/{id}/summary --> key points + deadlines (JSON)
Key points + "Coming up"      <--   saved to SQLite
```

The AI services sit behind small interfaces, so the tests swap in fakes and run without an API key or internet.

## Run it locally

> **Note:** live captions and AI summaries use the OpenAI API, so you'll need your own API key. Usage costs a few cents per lecture.

You need Python 3.11+, Node 18+, and an OpenAI API key.

```bash
# Backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then add your OpenAI key to .env

# Frontend
cd frontend
npm install
npm run build
cd ..

# Start
uvicorn app.main:app --reload
```

Open http://localhost:8000. For frontend development with instant reloads, run `npm run dev` in `frontend/` and open http://localhost:5173.

## Tests

```bash
python -m pytest            # backend: API, captions, summaries, deadlines
cd frontend && npm test     # accessibility: axe-core + screen reader and keyboard behavior
```

## API

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/api/captions` | Transcribe a short audio clip |
| GET | `/api/notes?q=&course=` | List and search notes |
| POST | `/api/notes` | Create a note |
| PATCH / DELETE | `/api/notes/{id}` | Update or delete a note |
| POST | `/api/notes/{id}/summary` | Get AI key points and deadlines |
| GET | `/api/deadlines` | Upcoming deadlines, soonest first |

Interactive docs: http://localhost:8000/docs

## Background

EchoNote started as a native iOS app in Swift. I rebuilt it as an accessible web app so it works on any device, and added AI study tools and automated accessibility testing.

## Author

**Daniella Melero Pereira** · [LinkedIn](https://linkedin.com/in/daniellamelero) · [GitHub](https://github.com/daniellameleroo)