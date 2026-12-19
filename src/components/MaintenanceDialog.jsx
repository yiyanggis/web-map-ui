import { useId, useRef } from "react";
import { useTranslation } from "../i18n.js";
import "../styles/maintenance-dialog.css";

export default function MaintenanceDialog({ name, buttonClassName }) {
  const { t } = useTranslation();
  const dialog = useRef(null);
  const title = useId();
  const message = useId();
  return (
    <>
      <button type="button" className={buttonClassName} aria-haspopup="dialog"
        aria-label={t("{{game}} is under maintenance.", { game: t(name) })}
        onClick={() => dialog.current.showModal()}>
        <span aria-hidden="true">🚧</span> {t("Under maintenance")}
      </button>
      <dialog ref={dialog} className="maintenance-dialog" aria-labelledby={title} aria-describedby={message}>
        <span aria-hidden="true">🚧</span>
        <h2 id={title}>{t(name)}</h2>
        <p id={message}>{t("This game is under maintenance. Please check back later!")}</p>
        <form method="dialog"><button>{t("Close")}</button></form>
      </dialog>
    </>
  );
}
