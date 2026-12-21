import { MessageDialog } from "../components/dialogs/BaseDialog.jsx";
import { useTranslation } from "../i18n.js";
import { useState } from "react";

export default function LevelNav({ levels, index, onSelect, upcoming, children }) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState(false);
  const current = levels[index];

  function choose(event) {
    const id = event.target.value;
    if (id === upcoming?.id) {
      setPreview(true);
      return;
    }
    const next = levels.findIndex(level => level.id === id);
    if (next >= 0 && next !== index) onSelect(next);
  }

  return (
    <nav className="levels" aria-label={t("Choose a level")}>
      {[false, true].map(bonus => {
        const active = current && Boolean(current.bonus) === bonus;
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
      {children}
      {upcoming && (
        <MessageDialog open={preview} onClose={() => setPreview(false)} icon={upcoming.icon}
          title={t(upcoming.name) + " · " + t("Coming soon!")}
          message={t(upcoming.description)} action={t("Back to game")} />
      )}
    </nav>
  );
}
