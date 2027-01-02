import { useTranslation } from "../i18n.js";
import animals from "web-map-assets/images/gallery/animals.svg";
import landmarks from "web-map-assets/images/gallery/landmarks.svg";
import "../styles/discovery.css";

const games = [
  ["animals", animals, "Animal Map", "Can you find the panda’s home?"],
  ["landmarks", landmarks, "Landmark Map", "Can you spot the Eiffel Tower?"]
];

export default function GameDiscovery() {
  const { t } = useTranslation();
  return <nav className="ygis-discovery" aria-label={t("Where to next?")}>
    <strong>{t("Where to next?")}</strong>
    <div>
      {games.map(([path, image, title, question]) =>
        <a key={path} href={`https://ygismap.com/${path}/`} target="_blank" rel="noopener noreferrer">
          <img src={image} alt="" />
          <span><b>{t(title)} ↗</b><small>{t(question)}</small></span>
        </a>)}
    </div>
  </nav>;
}
