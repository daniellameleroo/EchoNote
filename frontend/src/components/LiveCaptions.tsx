import { useCaptions } from "../hooks/useCaptions";

interface Props {
  onStatus: (message: string) => void;
  onSaveAsNote: (text: string) => void;
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" stroke="currentColor" strokeWidth="2"
        fill="none" strokeLinecap="round" />
    </svg>
  );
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
    <section className="captions-card" aria-labelledby="captions-heading">
      <div className="captions-top">
        <div>
          <h2 id="captions-heading">Live captions</h2>
          <p className="muted">
            {isRecording ? "Listening. New words show up every few seconds." : "Start when your class begins."}
          </p>
        </div>
        <button type="button" className={isRecording ? "mic-button is-on" : "mic-button"}
          onClick={toggle} aria-pressed={isRecording}>
          <MicIcon />
          {isRecording ? "Stop" : "Start captions"}
        </button>
      </div>

      <div className="sheet" role="log" aria-live="polite" aria-label="Live captions">
        {captions.length === 0 ? (
          <p className="sheet-empty">Your captions will be written here.</p>
        ) : (
          captions.map((line, i) => (
            <p key={i} className="caption-line">
              {i === captions.length - 1 ? <mark>{line}</mark> : line}
            </p>
          ))
        )}
      </div>

      <div className="captions-actions">
        <button type="button" className="text-button" onClick={() => onSaveAsNote(captions.join(" "))}
          disabled={captions.length === 0}>
          Save to my notes
        </button>
        <button type="button" className="text-button" onClick={clear} disabled={captions.length === 0}>
          Clear captions
        </button>
      </div>
    </section>
  );
}
