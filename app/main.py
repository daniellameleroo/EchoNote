"""EchoNote: accessible lecture captions and notes for Deaf and hard-of-hearing students."""
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()  # read .env before anything uses the settings

from fastapi import FastAPI  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

from app.db import init_db  # noqa: E402
from app.routers import captions, deadlines, notes  # noqa: E402

FRONTEND_DIST = Path(__file__).parent.parent / "frontend" / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="EchoNote", version="1.0.0", lifespan=lifespan)
app.include_router(notes.router)
app.include_router(captions.router)
app.include_router(deadlines.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


# Serve the built React app (run `npm run build` in frontend/ first).
# This goes last so the /api routes above take priority.
if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")