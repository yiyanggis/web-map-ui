import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import chinese from "./zh-CN.json";

const key = "map-games-language";
function preference() {
  const saved = document.cookie.split("; ").find(row => row.startsWith(key + "="))?.split("=")[1];
  return saved === "en" || saved === "zh-CN" ? saved : null;
}

const initial = preference() || (/^zh/i.test(navigator.language) ? "zh-CN" : "en");
i18n.use(initReactI18next).init({
  lng: initial, fallbackLng: "en", load: "currentOnly",
  keySeparator: false, nsSeparator: false,
  resources: { en: { translation: {} }, "zh-CN": { translation: chinese } },
  interpolation: { escapeValue: false }
});

export function addTranslations(entries) {
  i18n.addResourceBundle("zh-CN", "translation", entries);
  const pageTitle = document.title;
  const update = () => {
    document.documentElement.lang = i18n.language;
    document.title = i18n.t(pageTitle);
  };
  update();
  i18n.on("languageChanged", update);
  window.addEventListener("focus", () => {
    const saved = preference();
    if (saved && saved !== i18n.language) i18n.changeLanguage(saved);
  });
}

export function selectLanguage(language) {
  // A host cookie shares the selection across game paths and local dev ports.
  document.cookie = key + "=" + language + "; Path=/; Max-Age=31536000; SameSite=Lax";
  i18n.changeLanguage(language);
}

// Leaflet rebuilds its layer list from HTML strings when an overlay changes.
// Escape text via the DOM and let the document language select the label.
export function layerLabel(key) {
  return ["en", "zh-CN"].map(lng => {
    const span = document.createElement("span");
    span.lang = lng;
    span.className = "map-layer-label";
    span.textContent = i18n.t(key, { lng });
    return span.outerHTML;
  }).join("");
}

export { useTranslation } from "react-i18next";
export default i18n;
