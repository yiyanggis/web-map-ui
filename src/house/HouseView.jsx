import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { createHouseScene } from "./scene.js";
import { animals as standIns } from "./animals.js";
import "./house.css";

// Import separately from web-map-ui/house. Pages without a house never load three.js.
//
// house: { width, depth, wall, lowWall, partition, door } in metres. The hallway runs east to west.
// rooms: [{ id, name, latin, fact, x, z, w, d, floor, animal, pool, log, tank }]. x is east and z is south
//        of the middle of the house. animal names a maker and defaults to the room's id, and scale
//        resizes it. tank turns the room into a fish tank.
// levels: [{ id, name, rooms }] from the ground up, in place of rooms, for a house with several floors.
//         All floors share the shape of the house. Room ids must differ across the whole house.
// animals: extra makers, { name: room => ({ group, move(seconds) }) }, added to the built-in stand-ins.
// Keep house, rooms, levels and animals outside the render function. New objects rebuild the scene.
export default function HouseView({ title, eyebrow, intro, note, sign = title, house, rooms, levels: floors, animals, onRoom }) {
  const { t } = useTranslation();
  const host = useRef(null), scene = useRef(null), tags = useRef({});
  const [open, setOpen] = useState(false);
  const [low, setLow] = useState(true);
  const [picked, setPicked] = useState(null);
  const [failed, setFailed] = useState(false);
  const levels = useMemo(() => floors ?? [{ id: "ground", rooms }], [floors, rooms]);
  // Lifting the roof shows the top floor first.
  const [chosen, setLevel] = useState(levels.length-1);
  const level = Math.min(chosen, levels.length-1);
  const room = levels[level].rooms.find(r => r.id === picked);

  function visit(id) {
    setPicked(id);
    if (id) {
      setLevel(levels.findIndex(l => l.rooms.some(r => r.id === id)));
      setOpen(true);
    }
    onRoom?.(id);
  }
  function toggle() {
    setOpen(!open);
    if (picked) visit(null);
  }

  function show(index) {
    if (picked) visit(null);
    setLevel(index);
    setOpen(true);
  }

  const latest = useRef({});
  latest.current = { open, low, level, room: picked, visit };
  useEffect(() => {
    try {
      scene.current = createHouseScene(host.current, {
        house, levels, sign: sign && t(sign), animals: { ...standIns, ...animals }, tags: tags.current,
        onOpen: () => setOpen(true), onRoom: id => latest.current.visit(id)
      });
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
      return;
    }
    const { visit: _, ...state } = latest.current;
    scene.current.update(state);
    return () => { scene.current.dispose(); scene.current = null; };
  }, [house, levels, animals, sign, t]);
  useEffect(() => { scene.current?.update({ open, low, level, room: picked }); }, [open, low, level, picked]);

  function escape(e) {
    if (e.key !== "Escape") return;
    if (picked) visit(null);
    else if (open) setOpen(false);
  }
  return <section className="yg-house" aria-label={t(title)} onKeyDown={escape}>
    <div className="yg-house-layout">
      <div className="yg-house-panel">
        {eyebrow && <small>{t(eyebrow)}</small>}
        <h2>{t(title)}</h2>
        {intro && <p>{t(intro)}</p>}
        <div className="yg-house-actions">
          <button type="button" className="roof" disabled={failed} onClick={toggle}>{t(open ? "Put the roof back" : "Open the roof")}</button>
          <button type="button" aria-pressed={low} disabled={!open || failed} onClick={() => setLow(!low)}>{t("Low walls")}</button>
        </div>
        <nav aria-label={t("Rooms")}>
          {levels[level].rooms.map(r => <button type="button" key={r.id} aria-pressed={r.id === picked}
            onClick={() => visit(r.id === picked ? null : r.id)}>{t(r.name)}{r.latin && <em>{r.latin}</em>}</button>)}
        </nav>
        {note && <p className="yg-house-note">{t(note)}</p>}
      </div>
      <div className="yg-house-view" ref={host} role="group" aria-label={t("3D model of {{name}}", { name: t(title) })}>
        {failed && <p role="alert">{t("This 3D view requires WebGL.")}</p>}
        <div className="yg-house-tags">
          {levels.flatMap(l => l.rooms).map(r => <button type="button" key={r.id} style={{ display: "none" }} ref={el => { tags.current[r.id] = el; }}
            onClick={() => visit(r.id)}>{t(r.name)}</button>)}
        </div>
        {levels.length > 1 && !failed && <div className="yg-house-levels" role="group" aria-label={t("Floors")}>
          {levels.map((l, i) => <button type="button" key={l.id} aria-pressed={open && i === level}
            onClick={() => show(i)}>{l.name ? t(l.name) : t("Floor {{number}}", { number: i+1 })}</button>)}
        </div>}
        {room && <article className="yg-house-fact" aria-live="polite">
          <button type="button" aria-label={t("Close")} onClick={() => visit(null)}>×</button>
          <h3>{t(room.name)}</h3>
          {room.latin && <em>{room.latin}</em>}
          {room.fact && <p>{t(room.fact)}</p>}
        </article>}
      </div>
    </div>
  </section>;
}
