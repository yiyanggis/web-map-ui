import { useTranslation } from "../i18n.js";
import "../styles/donation.css";

// Public identifier from PayPal Donate. Never put credentials here.
// Set once for all apps or override at build time.
const defaultButtonId = import.meta.env.VITE_PAYPAL_DONATE_BUTTON_ID ?? "QABE2KTNF6C82";

export default function DonationButton({ hostedButtonId = defaultButtonId }) {
  const { t } = useTranslation();
  const id = hostedButtonId?.trim();
  const content = <>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21 3.5 12.4C-2 6.4 6.5-1 12 5.6 17.5-1 26 6.4 20.5 12.4Z"/>
    </svg>
    {t("Donate with PayPal")}
  </>;
  if (!id || !/^[a-z0-9]+$/i.test(id)) {
    return <div className="yg-donation">
      <button type="button" className="yg-donate" disabled>{content}</button>
      <small>{t("Donations coming soon")}</small>
    </div>;
  }
  return <div className="yg-donation">
    <a className="yg-donate" href={"https://www.paypal.com/donate/?hosted_button_id=" + id}
      target="_blank" rel="noopener noreferrer">{content}</a>
  </div>;
}
