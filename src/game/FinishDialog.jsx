import DonationButton from "../components/DonationButton.jsx";
import { BaseDialog } from "../components/dialogs/BaseDialog.jsx";
import { useTranslation } from "../i18n.js";
import { useState } from "react";

/* The results pop-up. Uses the browser's built-in <dialog>, so Esc closes it and keyboard focus stays inside. */
export default function FinishDialog({ title, placeholder = "Nickname", open, time, misses, message, canSave, onSave, onClose, onPlayAgain, nextLevel, onNext, showDonation = false }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");


  async function save() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try { await onSave(name.trim()); }
    catch { setError(t("Could not save your score.")); }
    setBusy(false);
  }

  return (
    <BaseDialog open={open} onClose={onClose} title={t(title)} className="finish-dialog"
      dismissOnBackdrop footer={<>
        {nextLevel && <button disabled={busy} onClick={onNext}>{t("Next")} · {t(nextLevel.name)}</button>}
        <button className="secondary" onClick={onPlayAgain}>{t("Play again")}</button>
        {showDonation && (
          <section className="finish-support">
            <h3>{t("Enjoy playing our games? Support our team")}</h3>
            <p>{t("Optional donations for grown-ups only.")}</p>
            <DonationButton />
          </section>
        )}
      </>}>
      <div className="stats">
        <div><span className="big">{time}</span><span className="lbl">{t("Time")}</span></div>
        <div><span className="big">{misses}</span><span className="lbl">{t(misses === 1 ? "Miss" : "Misses")}</span></div>
      </div>
      <p className="msg">{error || message}</p>
      {canSave && (
        <div className="row">
          <input data-initial-focus aria-label={t(placeholder)}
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
    </BaseDialog>
  );
}
