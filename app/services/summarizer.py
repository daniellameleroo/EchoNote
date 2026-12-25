"""AI summaries: turns a lecture transcript into key points.
The real version calls OpenAI; tests use a fake."""
import json
import os
from typing import Protocol

SYSTEM_PROMPT = """You help a Deaf or hard-of-hearing student review a lecture.
Read the transcript and reply with JSON only, in this shape:
{"key_points": ["...", "..."]}
Rules:
- 3 to 5 key points, each one short, clear sentence.
- Only use information that is in the transcript. Do not add facts."""


class Summarizer(Protocol):
    def summarize(self, transcript: str) -> list[str]: ...


class OpenAISummarizer:
    def __init__(self, model: str | None = None):
        from openai import OpenAI

        self.client = OpenAI()
        self.model = model or os.getenv("SUMMARY_MODEL", "gpt-4o-mini")

    def summarize(self, transcript: str) -> list[str]:
        response = self.client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},  # forces valid JSON
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": transcript},
            ],
        )
        data = json.loads(response.choices[0].message.content or "{}")
        return [str(point) for point in data.get("key_points", [])]


_summarizer: Summarizer | None = None


def get_summarizer() -> Summarizer:
    global _summarizer
    if _summarizer is None:
        _summarizer = OpenAISummarizer()
    return _summarizer