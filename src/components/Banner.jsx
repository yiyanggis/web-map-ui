import LanguagePicker from "./LanguagePicker.jsx";
import Account from "./Account.jsx";
import logo from "web-map-assets/images/shared/ygis.svg?no-inline";
import { useTranslation } from "../i18n.js";
import illustration from "web-map-assets/images/shared/banner.svg";
import "../styles/banner.css";

export default function Banner({ title, subtitle, children, image = illustration, alt = "", showLanguagePicker = true }) {
  const { t } = useTranslation();
  return (
    <header className="banner">
      <img className="banner-logo" src={logo} alt="YGIS" />
      <div className="banner-text">
        <h1>{t(title)}</h1>
        {subtitle && <p>{t(subtitle)}</p>}
        {children}
      </div>
      <img className="banner-img" src={image} alt={t(alt)} />
      <div className="banner-controls">
        {showLanguagePicker && <LanguagePicker />}
        {import.meta.env.MODE === "standalone" ?
          <a className="ygis-games-link" href="https://ygismap.com/" target="_blank" rel="noopener noreferrer">
            {t("More YGIS games")} ↗
          </a> : <Account />}
      </div>
    </header>
  );
}
