import { useState } from "react";
import { useTranslation } from "../i18n.js";
import { MessageDialog } from "./dialogs/BaseDialog.jsx";

export default function MaintenanceDialog({ name, buttonClassName }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={buttonClassName} aria-haspopup="dialog"
        aria-label={t("{{game}} is under maintenance.", { game: t(name) })}
        onClick={() => setOpen(true)}>
        <span aria-hidden="true">🚧</span> {t("Under maintenance")}
      </button>
      <MessageDialog open={open} onClose={() => setOpen(false)} title={t(name)} icon="🚧"
        message={t("This game is under maintenance. Please check back later!")} />
    </>
  );
}
