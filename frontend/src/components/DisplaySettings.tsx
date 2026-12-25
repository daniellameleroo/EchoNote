import { useEffect, useState } from "react";

interface Props {
  onStatus: (message: string) => void;
}

const MIN_SCALE = 0.8;
const MAX_SCALE = 1.6;

export default function DisplaySettings({ onStatus }: Props) {
  const [scale, setScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--font-scale", String(scale));
  }, [scale]);

  useEffect(() => {
    document.body.classList.toggle("high-contrast", highContrast);
  }, [highContrast]);

  function changeScale(step: number) {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(scale + step).toFixed(1)));
    setScale(next);
    onStatus(`Text size ${Math.round(next * 100)} percent.`);
  }

  function toggleContrast() {
    const next = !highContrast;
    setHighContrast(next);
    onStatus(next ? "High contrast on." : "High contrast off.");
  }

  return (
    <div className="display-controls" role="group" aria-label="Display settings">
      <button type="button" onClick={() => changeScale(-0.1)} aria-label="Make text smaller"
        disabled={scale <= MIN_SCALE}>
        A−
      </button>
      <button type="button" onClick={() => changeScale(0.1)} aria-label="Make text larger"
        disabled={scale >= MAX_SCALE}>
        A+
      </button>
      <button type="button" onClick={toggleContrast} aria-pressed={highContrast}>
        High contrast
      </button>
    </div>
  );
}
