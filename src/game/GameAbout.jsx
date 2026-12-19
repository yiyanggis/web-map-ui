import { BaseDialog } from "../components/dialogs/BaseDialog.jsx";
import { useState } from "react";
import { useTranslation } from "../i18n.js";
import "./game-about.css";

export default function GameAbout({ game }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const local = value => value[i18n.language] ?? value.en;
  return (
    <>
      <button type="button" className="game-about-button" aria-haspopup="dialog"
        onClick={() => setOpen(true)}>
        <span aria-hidden="true">ⓘ</span> {t("About", { context: "game" })}
      </button>
      <BaseDialog open={open} onClose={() => setOpen(false)} className="game-about"
        title={local(game.name)} size="large" dismissOnBackdrop
        footer={<button onClick={() => setOpen(false)}>{t("Close")}</button>}>
        <span className="version">{t("Version {{number}}", { number: game.versions[0].version })}</span>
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
      </BaseDialog>
    </>
  );
}
