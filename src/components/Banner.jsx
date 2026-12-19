import Account from "./Account.jsx";
import logo from "web-map-assets/images/shared/ygis.svg?no-inline";
import { selectLanguage, useTranslation } from "../i18n.js";
import illustration from "web-map-assets/images/shared/banner.svg";
import "../styles/banner.css";

export default function Banner({ title, subtitle, image = illustration, alt = "" }) {
  const { t, i18n } = useTranslation();
  return (
    <header className="banner">
      <img className="banner-logo" src={logo} alt="YGIS" />
      <div className="banner-text">
        <h1>{t(title)}</h1>
        {subtitle && <p>{t(subtitle)}</p>}
      </div>
      <img className="banner-img" src={image} alt={t(alt)} />
      <div className="banner-controls">
        <select className="language-picker" aria-label={t("Language")} value={i18n.language}
          onChange={e => selectLanguage(e.target.value)}>
          <option lang="en" value="en">English</option>
          <option lang="zh-CN" value="zh-CN">简体中文</option>
        </select>
        <Account />
      </div>
    </header>
  );
}
