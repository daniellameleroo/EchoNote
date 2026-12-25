import os
from typing import Protocol


class Transcriber(Protocol):
    def transcribe(self, audio: bytes, filename: str) -> str: ...


class OpenAITranscriber:
    def __init__(self, model: str | None = None):
        from openai import OpenAI

        self.client = OpenAI() 
        self.model = model or os.getenv("TRANSCRIBE_MODEL", "gpt-4o-mini-transcribe")

    def transcribe(self, audio: bytes, filename: str) -> str:
        result = self.client.audio.transcriptions.create(
            model=self.model,
            file=(filename, audio),
        )
        return result.text.strip()


_transcriber: Transcriber | None = None


def get_transcriber() -> Transcriber:
    """Creates the OpenAI client once and reuses it."""
    global _transcriber
    if _transcriber is None:
        _transcriber = OpenAITranscriber()
    return _transcriber