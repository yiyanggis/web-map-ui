import { captureMap } from "./captureMap.js";
import { createPortal } from "react-dom";
import ReadAloud from "../../components/ReadAloud.jsx";
import { forwardRef, memo, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Map, NavigationControl, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslation } from "../../i18n.js";
import { setupBackground, countryLabels } from "./basemap.js";
import { projectZone, hitTest, boundsFor } from "./geometry.js";
import { gamePreferences, isShown } from "../../mapPreferences.js";
import "./map.css";

function Target({ shape, placed, renderSvg, hot, guided, alone, quiet, press, disabled, t }) {
  const { zone, x, y, rx, ry, size, shared } = shape;
  const done = zone.members.every(m => placed[m.id]);
  const place = t(zone.l);
  const side = alone ? "" : zone.labelSide; // A single name has room below its own circle.
  const label = side === "left" || side === "right"
    ? { left: (side === "left" ? -1 : 1) * (rx + 4), top: 0, transform: side === "left" ? "translate(-100%,-50%)" : "translateY(-50%)" }
    : { top: side === "above" ? -ry - 21 : ry + 3 };
  const className = ["zone", done ? "done" : hot ? "hot" : "", guided ? "guide-target" : ""].join(" ");
  return <div className="pin ml-target" data-interactive={!!press} style={{ left:x, top:y, "--slot": size+"px" }}>
    <svg width={rx*2} height={ry*2} style={{ left:-rx, top:-ry }} aria-hidden="true">
      {shared
        ? <rect className={className} width={rx*2} height={ry*2} onClick={press}/>
        : <circle className={className} cx={rx} cy={ry} r={rx} onClick={press}/>}
    </svg>
    <div className="residents">
      {zone.members.map(({id}) => placed[id]?.icon &&
        <span className="resident" key={id} dangerouslySetInnerHTML={{__html:renderSvg(placed[id].icon,true)}}/>)}
    </div>
    <span className={quiet ? "t quiet" : "t"} style={label} role={press ? "button" : undefined} tabIndex={press ? 0 : undefined}
      aria-label={disabled ? place : t("Hint for {{place}}",{place})} onClick={press}
      onKeyDown={e => {
        if (press && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); press(); }
      }}>{place}</span>
  </div>;
}

// DOM overlays need the same horizontal copies as the flat Mercator tiles.
function worldOffsets(map) {
  const left = map.project([-180, 0]).x;
  const width = map.project([180, 0]).x - left;
  if (!(width > 0)) return [0];
  const first = Math.floor(-left / width);
  const last = Math.floor((map.getContainer().clientWidth - left) / width);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * width);
}

function HintRegion({ map, hint, offset }) {
  const [sw,ne] = boundsFor(hint.bounds).map(point => map.project(point));
  return <div className="ml-hint" style={{left:sw.x + offset, top:ne.y, width:ne.x-sw.x, height:sw.y-ne.y}}/>;
}

// Import separately from web-map-ui/maplibre.
const empty = {};
// Zoom -1 shows the whole world in 256 pixels.
export const mapLibrePreferences = { ...gamePreferences, map: { min_zoom: -2, max_zoom: 5 } };
const MapLibreGameMap = forwardRef(function MapLibreGameMap({
  level, items, placed = empty, renderSvg, targetLabel, collapsed = false, hint, guideZone,
  disableHints = false, onZonePress, addOverlay, initialBasemap, scene = false,
  readAloud, onMapProgress, extraLayers, resetIcon, transformConstrain, renderWorldCopies = false, levelPadding = 16,
  mainZone, preferences = mapLibrePreferences
}, ref) {
  const {t, i18n} = useTranslation();
  const host = useRef(null);
  const [map,setMap] = useState(null);
  const [base,setBase] = useState(null);
  const [visible,setVisible] = useState(true);
  const [hot,setHot] = useState(null);
  const [selection,setClue] = useState(null);
  const [tools,setTools] = useState(null);
  const [failed,setFailed] = useState(false);
  const [,redraw] = useState(0);
  const activeHint = disableHints ? null : hint;
  const offsets = map && renderWorldCopies ? worldOffsets(map) : [0];
  const shapes = map ? Object.values(level.zones).flatMap(zone => {
    const shape = projectZone(map, zone, preferences.drawings.pictures);
    return offsets.flatMap(offset => {
      const x = shape.x + offset;
      const margin = shape.rx + 120;
      if (renderWorldCopies && (x < -margin || x > map.getContainer().clientWidth + margin)) return [];
      // Keep React keys stable as the pixel width of a world changes on zoom.
      const copy = offset ? Math.round(offset / (512 * 2 ** map.getZoom())) : 0;
      return [{ ...shape, x, copy }];
    });
  }) : [];
  const clue = selection?.id;

  useImperativeHandle(ref, () => ({
    captureFinishedMap(signal) {
      return captureMap({ map, level, placed, renderSvg, base }, signal);
    },
    openZoneHint(id) {
      if (!disableHints && level.zones[id]) { setVisible(true); setClue({ id }); }
    },
    closeZoneHint() { setClue(null); },
    zoneAt(clientX,clientY) {
      if (!map || !visible) return null;
      const r = host.current.getBoundingClientRect();
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
      return hitTest(shapes, placed, clientX-r.left, clientY-r.top);
    },
    setHot
  }));

  useEffect(() => {
    let instance;
    try {
      instance = new Map({
        container: host.current, style: {version:8, sources:{}, layers:[]},
        minZoom:scene ? -2 : preferences.map.min_zoom, maxZoom:scene ? 21 : preferences.map.max_zoom, maxPitch:scene ? 70 : 0, dragRotate:scene, touchPitch:scene,
        transformConstrain: transformConstrain ?? null, renderWorldCopies, attributionControl:false
      });
    } catch {
      setFailed(true);
      return;
    }
    if (!scene) {
      instance.touchZoomRotate.disableRotation();
      instance.keyboard.disableRotation();
      instance.addControl(new NavigationControl({showCompass:false}), "top-left");
    }
    const refresh = () => redraw(n => n+1);
    if (!scene) {
      instance.on("move",refresh);
      instance.on("resize",refresh);
    }
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(host.current);
    let dispose;
    instance.once("load", () => {
      if (!scene) dispose = setupBackground(instance,setBase,host.current,
        import.meta.env.MODE === "standalone" ? "countries" : initialBasemap);
      setMap(instance);
    });
    return () => {
      observer.disconnect();
      dispose?.();
      instance.off("move",refresh);
      instance.off("resize",refresh);
      instance.remove();
    };
  }, []);

  useEffect(() => {
    if (!onMapProgress) return;
    if (failed) { onMapProgress("partial"); return; }
    if (map) onMapProgress("zones");
  }, [map, failed, onMapProgress]);

  useEffect(() => {
    if (!map || !base?.id || !onMapProgress) return;
    onMapProgress(base.id);
    let partial = false;
    const error = () => { partial = true; };
    const ready = () => onMapProgress(partial ? "partial" : "base");
    map.on("error", error);
    map.once("idle", ready);
    map.triggerRepaint();
    return () => {
      map.off("idle", ready);
      map.off("error", error);
    };
  }, [map, base?.id, onMapProgress]);

  function reset() {
    setClue(null);
    map.stop().fitBounds(boundsFor(level.bounds), {duration:0, padding:levelPadding});
  }
  useEffect(() => {
    if (!map) return;
    setHot(null);
    reset();
  },[map,level]);

  // SDK-specific extensions receive the loaded MapLibre instance.
  useEffect(() => {
    if (map) return addOverlay?.(map,level.id);
  },[map,level.id,addOverlay]);

  useEffect(() => {
    if (!activeHint) return;
    setVisible(true);
    map?.stop().fitBounds(boundsFor(activeHint.bounds), {duration:0,padding:32});
  },[map,activeHint]);

  useEffect(() => { setClue(null); },[hint,placed,disableHints]);
  useEffect(() => {
    const zone = level.zones[clue];
    if (!map || !visible || disableHints || !zone) return;
    const content = document.createElement("div");
    content.setAttribute("role","status");
    const title = document.createElement("strong");
    title.textContent = t(zone.l);
    const message = document.createElement("div");
    const item = items?.find(entry => entry.zoneId === clue && !placed[entry.id]);
    message.textContent = items
      ? (item ? t(item.hint?.clue || item.desc || item.range || zone.l) : t("You matched everything here!"))
      : (zone.areaHint ? t(zone.areaHint) : "");
    content.append(title,message);
    if (readAloud && zone.areaHint) {
      const slot = document.createElement("div");
      slot.className = "clue-tools";
      content.append(slot);
      setTools(slot);
    }
    const close = () => setClue(null);
    const popup = new Popup({className:"ml-clue",maxWidth:"230px",offset:14,focusAfterOpen:false})
      .setLngLat(selection.point ?? projectZone(map,zone).center).setDOMContent(content).addTo(map);
    popup.on("close",close);
    return () => { popup.off("close",close); popup.remove(); setTools(null); };
  },[map,visible,disableHints,selection,level,items,placed,t,readAloud]);

  const interactive = !disableHints || !!onZonePress;
  const { place_names, country_names } = preferences.layers;
  const far = !!map && !isShown(place_names, map.getZoom());
  return <>
    {tools && readAloud && level.zones[clue]?.areaHint &&
      createPortal(<ReadAloud {...readAloud(level.zones[clue].areaHint)} />, tools)}
    <div className={scene ? "map ml-game ml-scene" : "map ml-game"}>
      <div className="ml-canvas" ref={host}/>
      {failed && <p role="alert">{t("This map requires WebGL.")}</p>}
      {map && !scene && <>
        <div className="ml-features">
          {base?.names && isShown(country_names, map.getZoom()) && countryLabels(map,base.names,i18n.language==="zh-CN",visible ? shapes : [], offsets).map(({x,y,text},i) =>
            <div className="country-name" key={i} style={{left:x,top:y}}><span>{text}</span></div>)}
          {visible && activeHint && offsets.map(offset => <HintRegion key={offset} map={map} hint={activeHint} offset={offset}/>)}
          {visible && shapes.map(shape => {
            const id = shape.zone.id;
            const press = () => { if (!onZonePress?.(id) && !disableHints) setClue({ id, point: renderWorldCopies ? map.unproject([shape.x, shape.y]) : shape.center }); };
            return <Target key={id + ":" + shape.copy} {...{shape,placed,renderSvg,t}} hot={hot===id}
              guided={guideZone===id} alone={far} quiet={far && id !== mainZone} disabled={disableHints} press={interactive ? press : undefined}/>;
          })}
        </div>
        <button className="ml-reset" type="button" onClick={reset} title={t("Reset map")} aria-label={t("Reset map")}>{resetIcon ?? "⌂"}</button>
        <details className="ml-layers" open={!collapsed}>
          <summary>{t("Layers")}</summary>
          {base && import.meta.env.MODE !== "standalone" && <select aria-label={t("Layers")} value={base.id} onChange={e=>base.choose(e.target.value)}>
            <option value="osm">OpenStreetMap</option>
            <option value="countries" disabled={base.failed}>{t("World countries")}</option>
          </select>}
          <label><input type="checkbox" checked={visible} onChange={e=>{setClue(null);setVisible(e.target.checked);}}/>{t(targetLabel)}</label>
          {extraLayers}
        </details>
      </>}
    </div>
    {!scene && <div className="credit" aria-live="polite">
      {base?.suggested && <div className="map-suggestion">
        {t("World countries is recommended for your region.")}
        <button type="button" onClick={()=>base.choose("countries")}>{t("Keep this map")}</button>
        <button type="button" onClick={()=>base.choose("osm")}>{t("Use OpenStreetMap")}</button>
      </div>}
      {base?.failed && t("Country map unavailable.")+" "}
      {base?.id === "osm" && <>{t("Map data")} © <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap contributors")}</a></>}
      {base?.id === "countries" && t("World countries (local GeoJSON)")}
    </div>}
  </>;
});

export const GameMap = memo(MapLibreGameMap);
export { GameMap as MapLibreGameMap };
export default GameMap;
