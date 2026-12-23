import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import chinese from "./zh-CN.json";

import duckChinese from "./duck-zh.json";
import ja from "./ja.json";
import es from "./es.json";

export const languages = { en: "English", "zh-CN": "简体中文", ja: "日本語", es: "Español" };
const key = "map-games-language";
function preference() {
  const saved = document.cookie.split("; ").find(row => row.startsWith(key + "="))?.split("=")[1];
  return Object.hasOwn(languages, saved) ? saved : null;
}

const initial = preference() || Object.keys(languages).find(code => code.split("-")[0] === navigator.language.split("-")[0]) || "en";
i18n.use(initReactI18next).init({
  lng: initial, fallbackLng: "en", load: "currentOnly",
  keySeparator: false, nsSeparator: false,
  resources: { ja: { translation: ja }, es: { translation: es }, en: { translation: en }, "zh-CN": { translation: { ...duckChinese, ...chinese } } },
  interpolation: { escapeValue: false }
});

export function addTranslations(entries, locales = {}) {
  for (const [code, data] of Object.entries(locales)) i18n.addResourceBundle(code, "translation", data);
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
  return Object.keys(languages).map(lng => {
    const span = document.createElement("span");
    span.lang = lng;
    span.className = "map-layer-label";
    span.textContent = i18n.t(key, { lng });
    return span.outerHTML;
  }).join("");
}

export { useTranslation } from "react-i18next";
export default i18n;
