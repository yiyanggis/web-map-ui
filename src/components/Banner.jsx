import { selectLanguage, useTranslation } from "../i18n.js";
import illustration from "../assets/banner.svg";
import "../styles/banner.css";

export default function Banner({ title, subtitle, image = illustration, alt = "" }) {
  const { t, i18n } = useTranslation();
  return (
    <header className="banner">
      <div className="banner-text">
        <h1>{t(title)}</h1>
        {subtitle && <p>{t(subtitle)}</p>}
      </div>
      <img className="banner-img" src={image} alt={t(alt)} />
      <select className="language-picker" aria-label={t("Language")} value={i18n.language}
        onChange={e => selectLanguage(e.target.value)}>
        <option lang="en" value="en">English</option>
        <option lang="zh-CN" value="zh-CN">简体中文</option>
      </select>
    </header>
  );
}
