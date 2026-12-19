import { useId, useRef } from "react";
import { useTranslation } from "../i18n.js";
import "./game-about.css";

export default function GameAbout({ game }) {
  const { t, i18n } = useTranslation();
  const dialog = useRef(null);
  const heading = useId();
  const local = value => value[i18n.language] ?? value.en;
  return (
    <>
      <button type="button" className="game-about-button" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>
        <span aria-hidden="true">ⓘ</span> {t("About", { context: "game" })}
      </button>
      <dialog ref={dialog} aria-labelledby={heading} className="game-about">
        <header>
          <h2 id={heading}>{local(game.name)}</h2>
          <span>{t("Version {{number}}", { number: game.versions[0].version })}</span>
        </header>
        <p>{local(game.description)}</p>
        <h3>{t("Version history")}</h3>
        <div className="release-list">
          {game.versions.map(release => (
            <section key={release.version}>
              <h4>v{release.version}</h4>
              <ul>{local(release.changes).map(change => <li key={change}>{change}</li>)}</ul>
            </section>
          ))}
        </div>
        <form method="dialog"><button>{t("Close")}</button></form>
      </dialog>
    </>
  );
}
