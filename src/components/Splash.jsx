import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import TriangleImage from "./TriangleImage.jsx";
import "../styles/splash.css";

const fade = 400; // Matches the transition in splash.css.

/**
 * Full-screen opening page: a poem that appears line by line, with a description and a button below.
 * `poem` is an array of lines; an empty string leaves a gap between verses.
 * `image` is an optional photo for the bottom-left corner.
 * The button (or Escape) reveals the page underneath, then `onDone` runs.
 */
export default function Splash({ poem = [], description, image, action = "Enter the map", onDone }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useLayoutEffect(() => {
    const element = ref.current;
    element.showModal();
    // Focusing the button instead could scroll past a long poem.
    element.focus({ preventScroll: true });
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      setGone(true);
      done.current?.();
    }, fade);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;
  return (
    <dialog ref={ref} className="yg-splash" tabIndex={-1} aria-label={t("Welcome")}
      data-leaving={leaving || undefined}
      onCancel={event => { event.preventDefault(); setLeaving(true); }}>
      {image && <TriangleImage className="splash-image" src={image} />}
      <div className="splash-layout">
        <div className="splash-poem">
          {poem.map((line, i) => <p key={i} style={{ "--line": i }}>{line && t(line)}</p>)}
        </div>
        <div className="splash-footer">
          {description && <p>{t(description)}</p>}
          <button type="button" onClick={() => setLeaving(true)}>{t(action)}</button>
        </div>
      </div>
    </dialog>
  );
}
