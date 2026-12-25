"""Tests for AI summaries. A fake summarizer stands in for OpenAI."""
import pytest

from app.main import app
from app.services.summarizer import get_summarizer


class FakeSummarizer:
    def __init__(self, points=None, fail=False):
        self.points = points or ["Stacks are last in, first out.", "Push adds to the top."]
        self.fail = fail
        self.calls = 0

    def summarize(self, transcript: str) -> list[str]:
        self.calls += 1
        if self.fail:
            raise RuntimeError("service down")
        return self.points


@pytest.fixture
def fake(client):
    fake = FakeSummarizer()
    app.dependency_overrides[get_summarizer] = lambda: fake
    yield fake


def make_note(client, transcript="Today we covered stacks. Push adds to the top."):
    response = client.post("/api/notes", json={"title": "Stacks", "transcript": transcript})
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