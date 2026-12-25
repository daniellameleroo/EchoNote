"""CRUD endpoints for lecture notes."""
from typing import Optional
from sqlalchemy import or_

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlmodel import Session, select

from app.db import get_session
from app.models import Deadline, Note, NoteCreate, NoteRead, NoteUpdate, utc_now
from app.services.summarizer import Summarizer, get_summarizer

router = APIRouter(prefix="/api/notes", tags=["notes"])


@router.post("", response_model=NoteRead, status_code=201)
def create_note(data: NoteCreate, session: Session = Depends(get_session)):
    note = Note.model_validate(data)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.get("", response_model=list[NoteRead])
def list_notes(
    course: Optional[str] = None,
    q: Optional[str] = Query(default=None, description="Search text in title or transcript"),
    session: Session = Depends(get_session),
):
    statement = select(Note)
    if course:
        statement = statement.where(Note.course == course)

    if q: 
        statement = statement.where(
            or_(
                Note.title.ilike(f"%{q}%"),
                Note.transcript.ilike(f"%{q}%"),
            )
        )


    statement = statement.order_by(Note.created_at.desc())
    return session.exec(statement).all()


@router.get("/{note_id}", response_model=NoteRead)
def get_note(note_id: int, session: Session = Depends(get_session)):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@router.patch("/{note_id}", response_model=NoteRead)
def update_note(note_id: int, data: NoteUpdate, session: Session = Depends(get_session)):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    note.sqlmodel_update(data.model_dump(exclude_unset=True))
    note.updated_at = utc_now()
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: int, session: Session = Depends(get_session)):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    for deadline in session.exec(select(Deadline).where(Deadline.note_id == note.id)).all():
        session.delete(deadline)
    session.delete(note)
    session.commit()
    return Response(status_code=204)

@router.post("/{note_id}/summary", response_model=NoteRead)
def summarize_note(
    note_id: int,
    session: Session = Depends(get_session),
    summarizer: Summarizer = Depends(get_summarizer),
):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    if not note.transcript.strip():
        raise HTTPException(status_code=400, detail="This note has no text to summarize")

    try:
        analysis = summarizer.analyze(note.transcript, note.created_at.date())
    except Exception as err:
        print("Summary error:", repr(err))
        raise HTTPException(status_code=502, detail="The summary service failed. Try again.")

    note.summary = "\n".join(analysis.key_points)  # one key point per line
    note.updated_at = utc_now()

    # Replace any deadlines from an earlier summary of this note
    for old in session.exec(select(Deadline).where(Deadline.note_id == note.id)).all():
        session.delete(old)
    for found in analysis.deadlines:
        session.add(Deadline(note_id=note.id, title=found.title, due_date=found.due_date))

    session.add(note)
    session.commit()
    session.refresh(note)
    return note