import { useEffect, useRef } from "react";
import { useTranslation } from "../i18n.js";
import { readLine, stopReading } from "../speech.js";
import "../styles/read-aloud.css";

/* A button that reads something aloud.
     src   a recording to play
     text  the words, read by the browser's own voice when there is no recording or it cannot play
     compact  show only the icon, for small spaces; `about` then says what it reads, for screen readers
     lang  language of the text, by default the one chosen in the language menu
   Reading stops when the button leaves the page or gets a new line. */
export default function ReadAloud({ src, text, label = "Read to me", compact = false, about, lang, rate = 0.85 }) {
  const { t, i18n } = useTranslation();
  const button = useRef(null);
  useEffect(() => {
    const own = button.current;
    return () => { if (own) stopReading(own); };
  }, [src, text]);

  const read = () => readLine(button.current, { src, text, lang: lang ?? i18n.language, rate });

  if (!src && !(text && window.speechSynthesis)) return null;
  return <button type="button" ref={button} className="secondary yg-read-aloud" data-compact={compact || undefined}
    aria-label={compact ? [t(label), about].filter(Boolean).join(": ") : undefined} onClick={read}>
    <span aria-hidden="true">🔊</span>{!compact && <> {t(label)}</>}
  </button>;
}
