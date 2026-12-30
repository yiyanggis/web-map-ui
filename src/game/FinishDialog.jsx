import Invitation from "./Invitation.jsx";
import DonationButton from "../components/DonationButton.jsx";
import { BaseDialog } from "../components/dialogs/BaseDialog.jsx";
import { useTranslation } from "../i18n.js";
import { useState } from "react";

function ProfileShare({ user, busy, save }) {
  const { t } = useTranslation();
  const key = "ygis.animals.share-time." + user.id;
  // Preview the same display name the leaderboard accepts.
  const name = (user.name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 20);
  const [agreed, setAgreed] = useState(() => {
    try { return localStorage.getItem(key) === "yes"; }
    catch { return false; }
  });

  function remember(checked) {
    setAgreed(checked);
    try {
      if (checked) localStorage.setItem(key, "yes");
      else localStorage.removeItem(key);
    } catch { /* Private browsing can disable storage. */ }
  }

  return <div className="profile-share">
    <label>
      <input type="checkbox" checked={agreed} disabled={busy}
        onChange={event => remember(event.target.checked)} />
      {t("I agree to share my time and misses as {{name}} on the public leaderboard.", { name })}
    </label>
    <button type="button" disabled={busy || !agreed || !name}
      onClick={() => { if (agreed) save(name); }}>{t("Share my time")}</button>
  </div>;
}

/* The results pop-up. Uses the browser's built-in <dialog>, so Esc closes it and keyboard focus stays inside. */
export default function FinishDialog({ title, placeholder = "Nickname", open, time, misses, message, canSave, scoreUser, onSave, onClose, onPlayAgain, nextLevel, onNext, invitation, showDonation = false, survey }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");


  async function save(displayName = name) {
    if (!displayName.trim() || busy) return;
    setBusy(true);
    setError("");
    try { await onSave(displayName.trim()); }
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
      {invitation && <Invitation invitation={invitation} time={time} misses={misses} />}
      <p className="msg">{error || message}</p>
      {survey}
      {canSave && scoreUser?.id && (
        <ProfileShare key={scoreUser.id} user={scoreUser} busy={busy} save={save} />
      )}
      {canSave && !scoreUser?.id && (
        <div className="row">
          <input data-initial-focus aria-label={t(placeholder)}
            value={name}
            maxLength={20}
            placeholder={t(placeholder)}
            autoComplete="nickname"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => !e.nativeEvent.isComposing && e.key === "Enter" && save()}
          />
          <button onClick={() => save()} disabled={busy}>{t("Save my time")}</button>
        </div>
      )}
    </BaseDialog>
  );
}
