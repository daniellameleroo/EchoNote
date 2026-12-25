"""Data models. Note is the database table; the others shape API input and output."""
from datetime import date, datetime, timezone
from typing import Optional

from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class NoteBase(SQLModel):
    title: str = Field(min_length=1, max_length=200)
    course: str = Field(default="General", max_length=100, index=True)
    transcript: str = ""


class Note(NoteBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    summary: Optional[str] = None  # filled in by the AI summary feature (step 3)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class NoteCreate(NoteBase):
    pass


class NoteUpdate(SQLModel):
    """Every field is optional so a client can update just one."""
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    course: Optional[str] = Field(default=None, max_length=100)
    transcript: Optional[str] = None


class NoteRead(NoteBase):
    id: int
    summary: Optional[str]
    created_at: datetime
    updated_at: datetime


class Deadline(SQLModel, table=True):
    """A due date the AI found in a lecture, like "Exam 2, next friday ay 5 pm"."""
    id: Optional[int] = Field(default=None, primary_key=True)
    note_id: int = Field(foreign_key="note.id", index=True)
    title: str = Field(max_length=200)
    due_date: Optional[date] = None

class DeadlineRead(SQLModel):
    id: int
    note_id: int
    title: str
    due_date: Optional[date]
    course: str
