import { useTranslation } from "../i18n.js";
import { formatTime } from "./format.js";

export default function Timer({ ms }) {
  const { t } = useTranslation();
  return (
    <div className="timerbar" role="timer" aria-label={t("Game timer")}>
      <span className="timer-label">{t("Time")}</span>
      <span className="timer">{formatTime(ms)}</span>
    </div>
  );
}
