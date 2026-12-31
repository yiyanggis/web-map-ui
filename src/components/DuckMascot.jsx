import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { readLine, stopReading } from "../speech.js";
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

/* voice(phrase) is optional: it finds the recording of an untranslated phrase, as { src, rate }.
   The duck then says its greeting when opened and its phrase on every cue, unless muted. */
export default function DuckMascot({ inline = false, onOpen, preview = false, message, motion = "default", announcement, onPreviewFact, cue, voice, muted = false }) {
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
//   const [talk, setTalk] = useState(false);
//   const [failed, setFailed] = useState(false);
  // Text bubbles and animation cues stay active while voice synthesis is disabled.
  const [returning] = useState(() => {
    try { return localStorage.getItem("yg-duck-visit") === "yes"; } catch { return false; }
  });
//   const utterance = useRef(null);
  const active = action?.name ?? motion;
  const greeting = returning ? "Good to see you again!" : speech.default;
  const phrase = action?.phrase || (active === "default" ? greeting : speech[active]);
//   const supported = !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
//   function silence() {
//     if (!utterance.current) return;
//     utterance.current = null;
//     window.speechSynthesis.cancel();
//   }
//   function say(key) {
//     if (!supported || muted) return;
//     silence();
//     setFailed(false);
//     const line = new window.SpeechSynthesisUtterance(t(key));
//     line.lang = ({ en:"en-US", ja:"ja-JP", es:"es-ES" })[i18n.language] || i18n.language;
//     line.rate = 0.92;
//     line.pitch = 1.12;
//     const voices = window.speechSynthesis.getVoices();
//     const voice = voices.find(v => v.lang === line.lang && v.localService)
//       || voices.find(v => v.lang.split(/[-_]/)[0] === line.lang.split("-")[0] && v.localService);
//     const matching = voice || voices.find(v => v.lang.split(/[-_]/)[0] === line.lang.split("-")[0]);
//     if (voices.length && !matching) {
//       setFailed(true);
//       return;
//     }
//     if (matching) line.voice = matching;
//     line.onend = line.onerror = e => {
//       if (utterance.current !== line) return;
//       utterance.current = null;
//       if (e.type === "error") setFailed(true);
//     };
//     utterance.current = line;
//     window.speechSynthesis.speak(line);
//   }
  useEffect(() => {
    try { localStorage.setItem("yg-duck-visit", "yes"); } catch { /* private browsing */ }
  }, []);
  function say(line) {
    const clip = !muted && voice?.(line);
    if (clip) readLine(trigger, { src: clip.src, clipRate: clip.rate });
  }
  useEffect(() => { if (muted || !voice) stopReading(trigger); }, [muted, voice]);
  useEffect(() => () => stopReading(trigger), []);
  useEffect(() => {
    if (!cue || !voice || muted) return;
    // Leave a moment for the game's own sound effect.
    const timer = setTimeout(() => say(cue.phrase), 450);
    return () => clearTimeout(timer);
  }, [cue]);
  useEffect(() => {
    if (!cue) return;
    setAction({ name:cue.name, phrase:cue.phrase, key:cue.key });
//     if (talk && !muted) say(cue.phrase);
  }, [cue]);
//   function previewLine(key) {
//     setAction({ name:key === "Good to see you again!" ? "default" : "cheer", phrase:key, key:Date.now() });
//     say(key);
//   }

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
    if (name === "cheer" && sound && !muted) audio.current = sing();
    setAction({ name, key: (action?.key || 0) + 1 });
  }

  function start(e) {
    moved.current = false;
    if (inline || e.button !== 0 || e.isPrimary === false || window.matchMedia?.(narrow).matches) return;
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
  const expanded = open || !!announcement;
  function close() {
    announcement?.onDismiss();
//     silence();
    stopReading(trigger);
    setOpen(false);
    trigger.current.focus();
  }
  return <div className="yg-duck" data-inline={inline || undefined} data-corner={inline ? undefined : corner} style={offset}
    onKeyDown={e => {
      if (e.key === "Escape" && expanded) close();
      if (inline || e.target !== trigger.current || window.matchMedia?.(narrow).matches) return;
      const [row, col] = corner.split("-");
      const next = {ArrowUp:"top-"+col, ArrowDown:"bottom-"+col, ArrowLeft:row+"-left", ArrowRight:row+"-right"}[e.key];
      if (next) { e.preventDefault(); setCorner(next); }
    }}>
    <button type="button" ref={trigger} className="yg-duck-trigger" aria-label={t("Duck guide")}
      aria-expanded={expanded} aria-controls={expanded ? id : undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
      onLostPointerCapture={stop} onClick={e => {
        if (!moved.current || e.detail === 0) {
//           if (open) silence();
//           else if (talk) say(phrase);
          if (announcement) close();
          else if (!open && onOpen) onOpen();
          else {
            if (open) stopReading(trigger);
            else if (!message) say(phrase);
            setOpen(!open);
          }
        }
        moved.current = false;
      }}>
      <DuckArt key={action?.key ?? motion} motion={active} />
    </button>
    {expanded && <div className="yg-bubble" id={id}>
      <button className="yg-close" type="button" aria-label={t("Close")} onClick={close}>×</button>
      <p aria-live="polite">{announcement?.content ?? message ?? t(phrase)}</p>
      {announcement && <button className="yg-discover" type="button" onClick={() => {
        setOpen(false);
        announcement.onExplore();
      }}>{announcement.label}</button>}
      {/* Voice preview disabled.
      {!message && <>
        <div className="yg-actions">
          <button type="button" disabled={muted || !supported} onClick={() => say(phrase)}>▶ {t("Listen")}</button>
          <label><input type="checkbox" disabled={muted || !supported} checked={talk}
            onChange={e => {
              setTalk(e.target.checked);
              if (e.target.checked) say(greeting);
              else silence();
            }}/>{t("Speak during play")}</label>
        </div>
        {(!supported || failed) && <small role="status">{t("Voice unavailable")}</small>}
        {preview && <div className="yg-actions yg-lines">
          {["Good job!", "Well done!", "Good to see you again!"].map(key =>
            <button type="button" key={key} onClick={() => previewLine(key)}>{t(key)}</button>)}
        </div>}
      </>}
      */}
      {preview && !announcement && <>
        {onPreviewFact && <button type="button" className="yg-discover" onClick={() => {
          setOpen(false);
          onPreviewFact();
        }}>Fun fact (dev)</button>}
        <div className="yg-actions">{Object.entries(moves).map(([name, label]) =>
          <button key={name} type="button" aria-pressed={active === name} onClick={()=>perform(name)}>{t(label)}</button>
        )}</div>
        <label><input type="checkbox" checked={sound} onChange={e=>setSound(e.target.checked)}/> {t("Play song")}</label>
      </>}
    </div>}
  </div>;
}
