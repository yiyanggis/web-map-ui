import { useTranslation } from "../i18n.js";
import { useEffect, useState } from "react";
import { formatTime } from "./format.js";

export default function Leaderboard({ refreshKey, level, loadScores, note }) {
  const { t } = useTranslation();
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => loadScores(level))
      .then((r) => { if (live) { setRows(r); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [refreshKey, level, loadScores]);

  return (
    <section className="board">
      <h2>{t("{{level}} fastest times", { level: t(level.name) })}</h2>
      {note && <small>{t(note)}</small>}
      <ol>
        {failed && <li>{t("Scores are unavailable right now.")}</li>}
        {!failed && rows && rows.length === 0 && <li>{t("No times yet. Be the first!")}</li>}
        {!failed && rows && rows.map((r, i) => (
          <li key={i}>
            <span className="t">{formatTime(r.timeMs)}</span>{"  "}{r.name} ({t("{{n}} misses", { n: r.misses })})
          </li>
        ))}
      </ol>
    </section>
  );
}
