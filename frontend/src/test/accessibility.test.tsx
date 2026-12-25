import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import type { Note } from "../api";
import DisplaySettings from "../components/DisplaySettings";
import LiveCaptions from "../components/LiveCaptions";
import NoteForm from "../components/NoteForm";
import NoteList from "../components/NoteList";

const sampleNote: Note = {
  id: 1,
  title: "Binary search trees",
  course: "CIIC 4020",
  transcript: "Smaller keys go on the left.",
  summary: null,
  created_at: "2026-12-24T12:00:00Z",
  updated_at: "2026-12-24T12:00:00Z",
};

describe("automated accessibility checks (axe)", () => {
  it("note list has no accessibility violations", async () => {
    const { container } = render(
      <NoteList notes={[sampleNote]} onDelete={() => {}} onSummarize={() => {}} summarizingId={null} />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("note form has no accessibility violations", async () => {
    const { container } = render(<NoteForm onSave={async () => {}} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("live captions section has no accessibility violations", async () => {
    const { container } = render(<LiveCaptions onStatus={() => {}} onSaveAsNote={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("screen reader and keyboard behavior", () => {
  it("delete button says which note it deletes", () => {
    render(
      <NoteList notes={[sampleNote]} onDelete={() => {}} onSummarize={() => {}} summarizingId={null} />
    );
    expect(screen.getByRole("button", { name: "Delete note: Binary search trees" })).toBeInTheDocument();
  });

  it("form fields have visible labels", () => {
    render(<NoteForm onSave={async () => {}} />);
    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Course")).toBeInTheDocument();
  });

  it("captions area is announced to screen readers", () => {
    render(<LiveCaptions onStatus={() => {}} onSaveAsNote={() => {}} />);
    const log = screen.getByRole("log", { name: "Live captions" });
    expect(log).toHaveAttribute("aria-live", "polite");
  });

  it("high contrast button reports on/off with aria-pressed", async () => {
    const onStatus = vi.fn();
    render(<DisplaySettings onStatus={onStatus} />);
    const button = screen.getByRole("button", { name: "High contrast" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onStatus).toHaveBeenCalledWith("High contrast on.");
  });
});