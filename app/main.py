"""EchoNote: accessible lecture captions and notes for Deaf and hard-of-hearing students."""
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()  # read .env before anything uses the settings

from fastapi import FastAPI  # noqa: E402
from fastapi.responses import FileResponse  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

from app.db import init_db  # noqa: E402
from app.routers import captions, deadlines, notes  # noqa: E402

STATIC_DIR = Path(__file__).parent / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="EchoNote", version="0.1.0", lifespan=lifespan)
app.include_router(notes.router)
app.include_router(captions.router)
app.include_router(deadlines.router)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(STATIC_DIR / "index.html")
