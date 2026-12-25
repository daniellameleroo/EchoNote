"""AI study helper: turns a lecture transcript into key points and deadlines.
The real version calls OpenAI; tests use a fake."""
import json
import os
from dataclasses import dataclass, field
from datetime import date
from typing import Protocol

SYSTEM_PROMPT = """You help a Deaf or hard-of-hearing student review a lecture.
The lecture happened on {lecture_date}. Read the transcript and reply with JSON only:
{{"key_points": ["..."], "deadlines": [{{"title": "...", "due_date": "YYYY-MM-DD"}}]}}
Rules:
- 3 to 5 key points, each one short, clear sentence.
- Deadlines are exams, quizzes, assignments, or projects with a due date mentioned in class.
  Turn phrases like "next Friday" into a real date using the lecture date.
  If a deadline has no clear date, use null for due_date.
- If there are no deadlines, return an empty list.
- Only use information that is in the transcript. Do not add facts."""


@dataclass
class DeadlineFound:
    title: str
    due_date: date | None


@dataclass
class Analysis:
    key_points: list[str]
    deadlines: list[DeadlineFound] = field(default_factory=list)


class Summarizer(Protocol):
    def analyze(self, transcript: str, lecture_date: date) -> Analysis: ...


def parse_date(value) -> date | None:
    """Returns a date, or None if the AI gave no date or a bad one."""
    try:
        return date.fromisoformat(value) if value else None
    except (TypeError, ValueError):
        return None


class OpenAISummarizer:
    def __init__(self, model: str | None = None):
        from openai import OpenAI

        self.client = OpenAI()
        self.model = model or os.getenv("SUMMARY_MODEL", "gpt-4o-mini")

    def analyze(self, transcript: str, lecture_date: date) -> Analysis:
        response = self.client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT.format(lecture_date=lecture_date.isoformat())},
                {"role": "user", "content": transcript},
            ],
        )
        data = json.loads(response.choices[0].message.content or "{}")
        return Analysis(
            key_points=[str(p) for p in data.get("key_points", [])],
            deadlines=[
                DeadlineFound(title=str(d.get("title", "")).strip(), due_date=parse_date(d.get("due_date")))
                for d in data.get("deadlines", [])
                if str(d.get("title", "")).strip()
            ],
        )


_summarizer: Summarizer | None = None


def get_summarizer() -> Summarizer:
    global _summarizer
    if _summarizer is None:
        _summarizer = OpenAISummarizer()
    return _summarizer