import { useEffect, useState } from "react";
import { useTranslation } from "../i18n.js";
import "../styles/timeline.css";

const speeds = { Slow: .5, Normal: 1, Fast: 2.5 };

/**
 * The control bar of a timeline: play, previous and next event, a slider and the speed.
 * It knows no dates, only a `position` from 0 to `length`, and normal speed plays 1 per second. So the page
 * decides the scale, which can be uneven: see web-personal-journey/src/journey.js.
 * `marks` are the events in order: { position, end, color }, drawn as bars. `format` gives the words for a position.
 * `setPosition` is a React state setter.
 */
export default function Timeline({ length, position, setPosition, playing, setPlaying, marks, format }) {
  const { t } = useTranslation();
  const [speed, setSpeed] = useState("Normal");
  const previous = marks.findLast(m => m.position < position), next = marks.find(m => m.position > position);
  const atEnd = position >= length;

  useEffect(() => {
    if (!playing) return;
    let request, before;
    const tick = now => {
      const passed = before === undefined ? 0 : Math.min(1000, now - before) / 1000;
      before = now;
      setPosition(p => Math.min(length, p + passed * speeds[speed]));
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, speed, length, setPosition]);
  useEffect(() => { if (atEnd) setPlaying(false); }, [atEnd, setPlaying]);

  function seek(value) { setPlaying(false); setPosition(value); }
  const percent = value => value / length * 100 + "%";

  return <section className="yg-timeline" aria-label={t("Timeline")}>
    <button type="button" className="timeline-play" onClick={() => { if (atEnd) setPosition(0); setPlaying(!playing); }}>
      {t(playing ? "Pause" : atEnd ? "Replay" : "Play")}</button>
    <button type="button" aria-label={t("Previous event")} disabled={!previous} onClick={() => seek(previous.position)}>‹</button>
    <div className="timeline-track">
      <div className="timeline-marks" aria-hidden="true">
        {marks.map(m => <i key={m.position} className={m.position <= position ? "past" : ""}
          style={{ left: percent(m.position), width: percent(m.end - m.position), "--mark": m.color }} />)}</div>
      <input type="range" min={0} max={length} step="any" value={position}
        aria-label={t("Timeline")} aria-valuetext={format(position)} onChange={e => seek(Number(e.target.value))} />
      <div className="timeline-ends" aria-hidden="true"><span>{format(0)}</span><span>{format(length)}</span></div>
    </div>
    <button type="button" aria-label={t("Next event")} disabled={!next} onClick={() => seek(next.position)}>›</button>
    <label>{t("Speed")} <select value={speed} onChange={e => setSpeed(e.target.value)}>
      {Object.keys(speeds).map(name => <option key={name} value={name}>{t(name)}</option>)}</select></label>
  </section>;
}
