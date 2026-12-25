import pytest

from app.main import app
from app.services.transcription import get_transcriber

class FakeTranscriber:
    def __init__(self, text="Hello class", fail=False):
        self.text = text 
        self.fail = fail
        self.calls = 0

    def transcribe(self, audio:bytes, filename: str) -> str:
        self.calls += 1
        if self.fail:
            raise RuntimeError("service down")
        return self.text


@pytest.fixture
def fake(client):
    fake = FakeTranscriber()
    app.dependency_overrides[get_transcriber] = lambda: fake
    yield fake


def upload(client, data=b"fake-audio-bytes", content_type="audio/webm", name="clip.webm"):
    return client.post("/api/captions", files={"audio": (name, data, content_type)})


def test_transcribes_audio_clip(client, fake):
    response = upload(client)
    assert response.status_code == 200
    assert response.json() == {"text": "Hello class"}
    assert fake.calls == 1


def test_empty_clip_is_rejected(client, fake):
    assert upload(client, data=b"").status_code == 400
    assert fake.calls == 0


def test_service_failure_returns_502(client, fake):
    fake.fail = True
    assert upload(client).status_code == 502


def test_non_audio_file_is_rejected(client, fake):
    response = upload(client, data=b"not audio", content_type="text/plain", name="notes.txt")
    assert response.status_code == 415
    assert fake.calls == 0 