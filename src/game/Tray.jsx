import { useTranslation } from "../i18n.js";
import ReadAloud from "../components/ReadAloud.jsx";
import { useEffect, useRef, useState } from "react";

/* Horizontal card viewer: scroll with the arrows, the wheel/trackpad or by swiping.
   Hover a card to expand it and read a short description.
   readAloud(text) is optional. It returns ReadAloud props for an untranslated clue, and adds a button that reads it. */
export default function Tray({ items, Icon, label, hintSize = 64, hintId, onHint, draggingId, shake, onPointerDown, arrowsOnly = false, selectedId, readAloud }) {
  const { t } = useTranslation();
  const scroller = useRef(null);
  const track = useRef(null);
  const pending = useRef(null);
  useEffect(() => () => pending.current?.(), []);
  const [edge, setEdge] = useState({ start: true, end: true });

  function update() {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }

  useEffect(() => {
    update();
    const ro = new ResizeObserver(update);
    ro.observe(scroller.current);
    ro.observe(track.current);
    return () => ro.disconnect();
  }, [items.length]);

  const scrollBy = (dir) => scroller.current.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  // Mouse: pick up immediately. Touch/pen: a sideways swipe scrolls the viewer,
  // pulling a card up or down picks the item up.
  function handleDown(ev, item) {
    if (arrowsOnly || ev.pointerType === "mouse") return onPointerDown(ev, item);
    pending.current?.();
    const sx = ev.clientX, sy = ev.clientY;
    const move = (e) => {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      cleanup();
      if (Math.abs(dy) > Math.abs(dx)) onPointerDown(e, item);
    };
    const cleanup = () => {
      pending.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
    };
    pending.current = cleanup;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  }

  return (
    <div className="viewer">
      <button className="nav" aria-label={t("Scroll {{items}} left", { items: t(label) })} disabled={edge.start} onClick={() => scrollBy(-1)}>‹</button>
      <div className="scroller" style={arrowsOnly ? { overflowX: "hidden" } : undefined} ref={scroller} onScroll={update} aria-label={t("{{items}} to place", { items: t(label) })}>
        <div className="track" ref={track}>
          {items.map((a) => (
            <div
              key={a.id}
              className={"chip" + (a.hint ? " has-clue" : "") + (shake === a.id ? " shake" : "")}
              data-selected={selectedId === a.id || undefined}
              style={{ touchAction: arrowsOnly ? "none" : undefined, opacity: draggingId === a.id ? 0.35 : 1 }}
              title={a.hint ? [a.desc, a.range].filter(Boolean).map(value => t(value)).join(" ") || t(a.hint.clue) : undefined}
              onPointerDown={(ev) => handleDown(ev, a)}
            >
              <Icon id={a.icon} size={a.hint ? hintSize : 64} />
              <div className="txt">
                <span className="name">{t(a.n)}</span>
                {a.hint ? <p className="clue">{t(a.hint.clue)}</p> :
                  <p className="desc">{t(a.desc)} {a.range && t(a.range)}</p>}
              </div>
              {a.hint && (
                <div className="hint-row" onPointerDown={ev => ev.stopPropagation()}>
                {readAloud && <ReadAloud compact about={t(a.n)} {...readAloud(a.hint.clue)} />}
                <button className="region-hint" aria-pressed={hintId === a.id}
                  aria-label={t("Map hint for {{item}}", { item: t(a.n) })}
                  onClick={() => onHint(a.id)}>
                  {t(hintId === a.id ? "Hide hint" : "Map hint")}
                </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <button className="nav" aria-label={t("Scroll {{items}} right", { items: t(label) })} disabled={edge.end} onClick={() => scrollBy(1)}>›</button>
    </div>
  );
}
