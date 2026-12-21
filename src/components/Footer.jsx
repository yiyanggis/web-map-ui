import FeedbackDialog from "./dialogs/FeedbackDialog.jsx";
import { useTranslation } from "../i18n.js";
import "../styles/footer.css";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="page-footer">
      <svg className="footer-wave" viewBox="0 0 1200 42" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#6acbc5" d="M0 26Q175 -12 380 19T800 15T1200 21V42H0Z" />
        <path fill="currentColor" d="M0 30Q160 0 390 28T800 24T1200 28V42H0Z" />
      </svg>
      <div className="footer-grid">
        <section>
          <h2>{t("About")}</h2>
          <p>{t("[About Map Games]")}</p>
        </section>
        <section>
          <h2>{t("Resources")}</h2>
          <p>{t("[Resource links]")}</p>
        </section>
        <section>
          <h2>{t("Contact")}</h2>
          <FeedbackDialog />
        </section>
        <section>
          <h2>{t("Legal")}</h2>
          <p>{t("[Legal information]")}</p>
        </section>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} {t("Map Games")} · YGIS v0.1.0-preview.1</span>
        <a href="#root">{t("Back to top")} <span aria-hidden="true">&uarr;</span></a>
      </div>
    </footer>
  );
}
