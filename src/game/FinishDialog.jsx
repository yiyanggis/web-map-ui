import { useTranslation } from "../i18n.js";
import { useEffect, useRef, useState } from "react";

/* The results pop-up. Uses the browser's built-in <dialog>, so Esc closes it and keyboard focus stays inside. */
export default function FinishDialog({ title, placeholder = "Nickname", open, time, misses, message, canSave, onSave, onClose, onPlayAgain, nextLevel, onNext }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) {
      d.showModal();
      d.querySelector("input")?.focus();   // start typing straight away
    }
    if (!open && d.open) d.close();
  }, [open]);

  async function save() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try { await onSave(name.trim()); }
    catch { setError(t("Could not save your score.")); }
    setBusy(false);
  }

  return (
    <dialog
      ref={ref}
      className="finish-dialog"
      aria-labelledby="finish-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}  // click on the dimmed backdrop
    >
      <button className="x" aria-label={t("Close")} onClick={onClose}>×</button>
      <h2 id="finish-title">{t(title)}</h2>
      <div className="stats">
        <div><span className="big">{time}</span><span className="lbl">{t("Time")}</span></div>
        <div><span className="big">{misses}</span><span className="lbl">{t(misses === 1 ? "Miss" : "Misses")}</span></div>
      </div>
      <p className="msg">{error || message}</p>
      {canSave && (
        <div className="row">
          <input
            value={name}
            maxLength={20}
            placeholder={t(placeholder)}
            autoComplete="nickname"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => !e.nativeEvent.isComposing && e.key === "Enter" && save()}
          />
          <button onClick={save} disabled={busy}>{t("Save my time")}</button>
        </div>
      )}
      <div className="row actions">
        {nextLevel && <button disabled={busy} onClick={onNext}>{t("Next")} · {t(nextLevel.name)}</button>}
        <button className="ghost-btn" onClick={onPlayAgain}>{t("Play again")}</button>
      </div>
    </dialog>
  );
}
