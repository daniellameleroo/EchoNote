import { useCaptions } from "../hooks/useCaptions";

interface Props {
  onStatus: (message: string) => void;
  onSaveAsNote: (text: string) => void;
}

export default function LiveCaptions({ onStatus, onSaveAsNote }: Props) {
  const { captions, isRecording, start, stop, clear } = useCaptions(onStatus);

  function toggle() {
    if (isRecording) {
      stop();
      onStatus("Captions stopped.");
    } else {
      start();
      onStatus("Captions started.");
    }
  }

  return (
    <section aria-labelledby="captions-heading">
      <h2 id="captions-heading">Live captions</h2>
      <p className="hint">Press Start, allow microphone access, and captions appear every few seconds.</p>

      <button type="button" onClick={toggle} aria-pressed={isRecording}>
        {isRecording ? "Stop captions" : "Start captions"}
      </button>
      <button
        type="button"
        className="secondary"
        onClick={() => onSaveAsNote(captions.join(" "))}
        disabled={captions.length === 0}
      >
        Save captions as a note
      </button>
      <button type="button" className="secondary" onClick={clear}>
        Clear
      </button>

      <div className="captions" role="log" aria-live="polite" aria-label="Live captions">
        {captions.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </section>
  );
}