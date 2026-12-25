"""Tests for AI summaries and deadlines. A fake summarizer stands in for OpenAI."""
from datetime import date, timedelta

import pytest

from app.main import app
from app.services.summarizer import Analysis, DeadlineFound, get_summarizer

NEXT_WEEK = date.today() + timedelta(days=7)
LAST_WEEK = date.today() - timedelta(days=7)


class FakeSummarizer:
    def __init__(self):
        self.analysis = Analysis(
            key_points=["Stacks are last in, first out.", "Push adds to the top."],
            deadlines=[DeadlineFound("Exam 2", NEXT_WEEK)],
        )
        self.fail = False
        self.calls = 0

    def analyze(self, transcript: str, lecture_date: date) -> Analysis:
        self.calls += 1
        if self.fail:
            raise RuntimeError("service down")
        return self.analysis


@pytest.fixture
def fake(client):
    fake = FakeSummarizer()
    app.dependency_overrides[get_summarizer] = lambda: fake
    yield fake


def make_note(client, transcript="Today we covered stacks. Exam 2 is next week."):
    response = client.post("/api/notes", json={"title": "Stacks", "course": "CIIC 4020", "transcript": transcript})
    return response.json()


def test_summary_is_saved_on_the_note(client, fake):
    note = make_note(client)
    response = client.post(f"/api/notes/{note['id']}/summary")
    assert response.status_code == 200
    assert response.json()["summary"] == "Stacks are last in, first out.\nPush adds to the top."
    assert client.get(f"/api/notes/{note['id']}").json()["summary"].startswith("Stacks")


def test_empty_note_cannot_be_summarized(client, fake):
    note = make_note(client, transcript="   ")
    assert client.post(f"/api/notes/{note['id']}/summary").status_code == 400
    assert fake.calls == 0


def test_summary_of_missing_note_returns_404(client, fake):
    assert client.post("/api/notes/999/summary").status_code == 404


def test_summary_service_failure_returns_502(client, fake):
    fake.fail = True
    note = make_note(client)
    assert client.post(f"/api/notes/{note['id']}/summary").status_code == 502


def test_deadlines_found_in_lecture_are_listed(client, fake):
    note = make_note(client)
    client.post(f"/api/notes/{note['id']}/summary")
    deadlines = client.get("/api/deadlines").json()
    assert deadlines == [
        {"id": deadlines[0]["id"], "note_id": note["id"], "title": "Exam 2",
         "due_date": NEXT_WEEK.isoformat(), "course": "CIIC 4020"}
    ]


def test_summarizing_again_does_not_duplicate_deadlines(client, fake):
    note = make_note(client)
    client.post(f"/api/notes/{note['id']}/summary")
    client.post(f"/api/notes/{note['id']}/summary")
    assert len(client.get("/api/deadlines").json()) == 1


def test_deleting_a_note_removes_its_deadlines(client, fake):
    note = make_note(client)
    client.post(f"/api/notes/{note['id']}/summary")
    client.delete(f"/api/notes/{note['id']}")
    assert client.get("/api/deadlines").json() == []


def test_past_deadlines_are_hidden(client, fake):
    fake.analysis.deadlines = [
        DeadlineFound("Old quiz", LAST_WEEK),
        DeadlineFound("Exam 2", NEXT_WEEK),
        DeadlineFound("Final project", None),
    ]
    note = make_note(client)
    client.post(f"/api/notes/{note['id']}/summary")
    titles = [d["title"] for d in client.get("/api/deadlines").json()]
    assert titles == ["Exam 2", "Final project"]