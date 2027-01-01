import { MailingListButton, MailingListDialog } from "./MailingList.jsx";
import DonationButton from "./DonationButton.jsx";
import FollowUs from "./FollowUs.jsx";
import FeedbackDialog from "./dialogs/FeedbackDialog.jsx";
import { useTranslation } from "../i18n.js";
import logo from "web-map-assets/images/shared/ygis.svg?no-inline";
import "../styles/footer.css";

// The public apps share an origin. Vite serves the gallery separately during development.
function galleryUrl(path) {
  if (!import.meta.env.DEV) return path;
  const url = new URL(path, window.location.origin);
  url.port = "5176";
  return url.href;
}

export default function Footer() {
  const { t } = useTranslation();
  return (
    <>
    <footer className="page-footer">
      <svg className="footer-wave" viewBox="0 0 1200 42" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#6acbc5" d="M0 26Q175 -12 380 19T800 15T1200 21V42H0Z" />
        <path fill="currentColor" d="M0 30Q160 0 390 28T800 21T1200 25V42H0Z" />
      </svg>
      <div className="footer-grid">
        <div className="footer-brand">
          <a href={galleryUrl("/")}><img src={logo} alt="YGIS Maps" /></a>
          <p>{t("Explore the world, one map at a time.")}</p>
          <FollowUs />
        </div>
        <nav aria-label={t("Explore")}>
          <h2>{t("Explore")}</h2>
          <a href={galleryUrl("/")}>{t("Map gallery")}</a>
          <a href={galleryUrl("/games/")}>{t("Our games")}</a>
          <MailingListButton />
        </nav>
        <nav aria-label="YGIS">
          <h2>YGIS</h2>
          <a href={galleryUrl("/about/")}>{t("About us")}</a>
          <a href={galleryUrl("/roadmap/")}>{t("Our Roadmap")}</a>
          <a href={galleryUrl("/privacy/")}>{t("Privacy policy")}</a>
          <a href={galleryUrl("/contact/")}>{t("Contact us")}</a>
        </nav>
        <div className="footer-help">
          <h2>{t("Have an idea?")}</h2>
          <p>{t("Tell us what would make playing more fun.")}</p>
          <FeedbackDialog />
        </div>
      </div>
      <section className="footer-support">
        <div>
          <h2>{t("Help keep our games free")}</h2>
          <p>{t("Parents and grown-ups can support new maps and games for everyone.")}</p>
        </div>
        <DonationButton />
      </section>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} YGIS Maps · v0.1.0 - alpha</span>
        <a href="#root">{t("Back to top")} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
    <MailingListDialog />
    </>
  );
}
