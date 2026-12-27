import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { readLine, stopReading } from "../speech.js";
import "../styles/read-aloud.css";

/* A button that reads something aloud.
     src   the recording to play. Without one, the button shows that the voice is unavailable
     compact  show only the icon, for small spaces; `about` then says what it reads, for screen readers
   When the recording cannot play, the button says so, and pressing it tries again.
   Reading stops when the button leaves the page or gets a new recording. */
export default function ReadAloud({ src, label = "Read to me", compact = false, about }) {
  const { t } = useTranslation();
  const button = useRef(null);
  const [failed, setFailed] = useState(null);   // the recording that could not play
  useEffect(() => {
    const own = button.current;
    return () => stopReading(own);
  }, [src]);

  function read() {
    setFailed(null);
    readLine(button.current, { src, onFail: () => setFailed(src) });
  }

  const unavailable = !src || failed === src;
  const words = t(unavailable ? "Voice unavailable" : label);
  return <button type="button" ref={button} className="secondary yg-read-aloud" disabled={!src}
    data-compact={compact || undefined} data-unavailable={unavailable || undefined}
    title={compact && unavailable ? words : undefined}
    aria-label={compact ? [words, about].filter(Boolean).join(": ") : undefined} onClick={read}>
    <span aria-hidden="true">{unavailable ? "🔇" : "🔊"}</span>{!compact && <> {words}</>}
  </button>;
}
