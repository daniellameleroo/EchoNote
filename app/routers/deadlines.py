"""Upcoming deadlines found in lectures."""
from datetime import date

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.db import get_session
from app.models import Deadline, DeadlineRead, Note

router = APIRouter(prefix="/api/deadlines", tags=["deadlines"])


@router.get("", response_model=list[DeadlineRead])
def upcoming_deadlines(session: Session = Depends(get_session)):
    rows = session.exec(select(Deadline, Note).where(Deadline.note_id == Note.id)).all()
    today = date.today()

    rows = [row for row in rows if row[0].due_date is None or row[0].due_date >= today]
    rows.sort(key=lambda row: (row[0].due_date is None, row[0].due_date or date.max))
    return [
        DeadlineRead(id=d.id, note_id=d.note_id, title=d.title, due_date=d.due_date, course=n.course)
        for d, n in rows
    ]