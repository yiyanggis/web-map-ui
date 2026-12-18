import { useTranslation } from "../i18n.js";
import { useRef } from "react";

export default function LevelNav({ levels, index, onSelect, upcoming }) {
  const { t } = useTranslation();
  const preview = useRef(null);
  const current = levels[index];

  function choose(event) {
    const id = event.target.value;
    if (id === upcoming?.id) {
      preview.current.showModal();
      return;
    }
    const next = levels.findIndex(level => level.id === id);
    if (next >= 0 && next !== index) onSelect(next);
  }

  return (
    <nav className="levels" aria-label={t("Choose a level")}>
      {[false, true].map(bonus => {
        const active = Boolean(current.bonus) === bonus;
        return (
          <label key={String(bonus)} className={active ? "active" : ""}>
            {t(bonus ? "Bonus levels" : "Standard levels")}
            <select value={active ? current.id : ""} onChange={choose}>
              <option disabled value="">{t("Choose a level")}</option>
              {levels.filter(level => Boolean(level.bonus) === bonus).map(level => (
                <option key={level.id} value={level.id}>{t(level.name)}</option>
              ))}
              {bonus && upcoming && <option value={upcoming.id}>{t(upcoming.name)}</option>}
            </select>
          </label>
        );
      })}
      {upcoming && (
        <dialog ref={preview} className="finish-dialog" aria-labelledby="upcoming-title">
          <span aria-hidden="true" style={{ fontSize: "3rem" }}>{upcoming.icon}</span>
          <h2 id="upcoming-title">{t(upcoming.name)} &middot; {t("Coming soon!")}</h2>
          <p>{t(upcoming.description)}</p>
          <form method="dialog"><button>{t("Back to game")}</button></form>
        </dialog>
      )}
    </nav>
  );
}
