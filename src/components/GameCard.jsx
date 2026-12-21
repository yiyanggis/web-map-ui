import MaintenanceDialog from "./MaintenanceDialog.jsx";
import { useTranslation } from "../i18n.js";
import "../styles/game-card.css";

export default function GameCard({ game }) {
  const { t } = useTranslation();
  const { name, url, cover, description, id } = game;
  return (
    <article className="game-card" id={id}>
      <div className="cover" aria-hidden="true">
        <img src={cover} alt="" />
        {game.characters?.map(src => <img key={src} className="character" src={src} alt="" />)}
      </div>
      <div className="card-copy">
        <h3>{t(name)}</h3>
        <p>{t(description)}</p>
        {game.maintenance ? (
          <MaintenanceDialog name={name} buttonClassName="play maintenance" />
        ) : url ? (
          <a className="play" href={url} aria-label={game.action ? t(game.action) + " " + t(name) : t("Play {{game}}", { game: t(name) })}>
            {t(game.action || "Play now")} <span aria-hidden="true">&rarr;</span>
          </a>
        ) : <span className="soon">{t("Coming soon")}</span>}
      </div>
    </article>
  );
}
