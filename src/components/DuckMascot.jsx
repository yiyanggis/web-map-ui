import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import DuckArt from "./DuckArt.jsx";
import "../styles/duck.css";

const narrow = "(max-width: 760px)";
const moves = { default: "Sit", leave: "Swim away", cheer: "Cheer", wrong: "Sigh" };
const speech = {
  default: "Quack! Where shall we go today?",
  cheer: "You did it!",
  wrong: "Oops! Let’s try again.",
  leave: "See you soon!"
};

// A short, rising three-note call. Audio only starts on a user gesture.
function sing() {
  if (!window.AudioContext) return;
  const audio = new AudioContext();
  [523, 659, 784].forEach((pitch, i) => {
    const voice = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + 0.12 + 0.32 * i;
    voice.type = "triangle";
    voice.frequency.setValueAtTime(pitch * 0.85, start);
    voice.frequency.exponentialRampToValueAtTime(pitch, start + 0.07);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.07, start + 0.055);
    volume.gain.linearRampToValueAtTime(0, start + 0.28);
    voice.connect(volume).connect(audio.destination);
    voice.start(start);
    voice.stop(start + 0.29);
    if (i === 2) voice.onended = () => audio.close();
  });
  return audio;
}

export default function DuckMascot({ preview = false, message, motion = "default" }) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [corner, setCorner] = useState("bottom-right");
  const [offset, setOffset] = useState(null);
  const [action, setAction] = useState(null);
  const [sound, setSound] = useState(false);
  const trigger = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const audio = useRef(null);
  const active = action?.name ?? motion;

  useEffect(() => {
    const media = window.matchMedia?.(narrow);
    function reset() {
      drag.current = null;
      setOffset(null);
      if (media?.matches) setCorner("bottom-right");
    }
    media?.addEventListener("change", reset);
    return () => {
      media?.removeEventListener("change", reset);
      if (audio.current?.state === "running") audio.current.close();
    };
  }, []);

  useEffect(() => {
    if (!action) return;
    const timer = setTimeout(() => setAction(null), 2400);
    return () => clearTimeout(timer);
  }, [action]);

  function perform(name) {
    if (audio.current?.state === "running") audio.current.close();
    if (name === "cheer" && sound) audio.current = sing();
    setAction({ name, key: (action?.key || 0) + 1 });
  }

  function start(e) {
    moved.current = false;
    if (e.button !== 0 || e.isPrimary === false || window.matchMedia?.(narrow).matches) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left, top, width, height };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const x = e.clientX - d.x, y = e.clientY - d.y;
    if (!moved.current && Math.hypot(x, y) < 6) return;
    moved.current = true;
    setOpen(false);
    const dx = Math.max(-d.left, Math.min(x, innerWidth - d.width - d.left));
    const dy = Math.max(-d.top, Math.min(y, innerHeight - d.height - d.top));
    setOffset({ transform: "translate(" + dx + "px," + dy + "px)" });
  }
  function stop(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (moved.current && e.type === "pointerup") {
      const row = e.clientY < innerHeight / 2 ? "top" : "bottom";
      setCorner(row + (e.clientX < innerWidth / 2 ? "-left" : "-right"));
    }
    drag.current = null;
    setOffset(null);
  }
  function close() {
    setOpen(false);
    trigger.current.focus();
  }
  return <div className="yg-duck" data-corner={corner} style={offset}
    onKeyDown={e => {
      if (e.key === "Escape" && open) close();
      if (e.target !== trigger.current || window.matchMedia?.(narrow).matches) return;
      const [row, col] = corner.split("-");
      const next = {ArrowUp:"top-"+col, ArrowDown:"bottom-"+col, ArrowLeft:row+"-left", ArrowRight:row+"-right"}[e.key];
      if (next) { e.preventDefault(); setCorner(next); }
    }}>
    <button type="button" ref={trigger} className="yg-duck-trigger" aria-label={t("Duck guide")}
      aria-expanded={open} aria-controls={open ? id : undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
      onLostPointerCapture={stop} onClick={e => {
        if (!moved.current || e.detail === 0) setOpen(!open);
        moved.current = false;
      }}>
      <DuckArt key={action?.key ?? motion} motion={active} />
    </button>
    {open && <div className="yg-bubble" id={id}>
      <button className="yg-close" type="button" aria-label={t("Close")} onClick={close}>×</button>
      <p aria-live="polite">{message ?? t(speech[active])}</p>
      {preview && <>
        <div className="yg-actions">{Object.entries(moves).map(([name, label]) =>
          <button key={name} type="button" aria-pressed={active === name} onClick={()=>perform(name)}>{t(label)}</button>
        )}</div>
        <label><input type="checkbox" checked={sound} onChange={e=>setSound(e.target.checked)}/> {t("Play song")}</label>
      </>}
    </div>}
  </div>;
}
