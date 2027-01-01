import { useTranslation } from "../i18n.js";
import "../styles/mailing-list.css";

export function MailingListButton() {
  const { t } = useTranslation();
  function openSignup() {
    document.getElementById("mailing-list-dialog").showModal();
    if (window.ml) return;
    window.ml = function () {
      (window.ml.q ||= []).push(arguments);
    };
    window.ml("account", "2896018");
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://assets.mailerlite.com/js/universal.js";
    document.head.appendChild(script);
  }
  return (
    <button type="button" className="signup-trigger" aria-haspopup="dialog" onClick={openSignup}>
      {t("Join the mailing list")}
    </button>
  );
}

export function MailingListDialog() {
  const { t } = useTranslation();
  return (
  <dialog className="signup-dialog" id="mailing-list-dialog" aria-label={t("Join the mailing list")}>
    <form method="dialog"><button aria-label={t("Close")}>×</button></form>
    <div className="ml-embedded" data-form="F9x48Z" />
    <a className="signup-fallback" href="mailto:contact@ygismap.com?subject=Join%20the%20YGIS%20Maps%20mailing%20list">
      {t("Join the mailing list")} · contact@ygismap.com
    </a>
  </dialog>
  );
}
