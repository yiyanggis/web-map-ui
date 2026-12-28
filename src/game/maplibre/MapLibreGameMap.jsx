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

function HintRegion({ map, hint }) {
  const [sw,ne] = boundsFor(hint.bounds).map(point => map.project(point));
  return <div className="ml-hint" style={{left:sw.x, top:ne.y, width:ne.x-sw.x, height:sw.y-ne.y}}/>;
}

// Import separately from web-map-ui/maplibre. Leaflet games never load this SDK.
const empty = {};
// Zoom counts one lower here than in GameMap: zoom -1 shows the whole world in 256 pixels.
export const mapLibrePreferences = { ...gamePreferences, map: { min_zoom: -2, max_zoom: 5 } };
const MapLibreGameMap = forwardRef(function MapLibreGameMap({
  level, items, placed = empty, renderSvg, targetLabel, collapsed = false, hint, guideZone,
  disableHints = false, onZonePress, addOverlay, initialBasemap, scene = false,
  mainZone, // Outside the zoom limits of place_names only the name of mainZone is shown, so names do not overlap.
  preferences = mapLibrePreferences // from the project's map_preferences.json
}, ref) {
  const {t, i18n} = useTranslation();
  const host = useRef(null);
  const [map,setMap] = useState(null);
  const [base,setBase] = useState(null);
  const [visible,setVisible] = useState(true);
  const [hot,setHot] = useState(null);
  const [clue,setClue] = useState(null);
  const [failed,setFailed] = useState(false);
  const [,redraw] = useState(0);
  const activeHint = disableHints ? null : hint;
  const shapes = map ? Object.values(level.zones).map(z => projectZone(map,z,preferences.drawings.pictures)) : [];

  useImperativeHandle(ref, () => ({
    openZoneHint(id) {
      if (!disableHints && level.zones[id]) { setVisible(true); setClue(id); }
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
        renderWorldCopies:false, attributionControl:false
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
      if (!scene) dispose = setupBackground(instance,setBase,host.current,initialBasemap);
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

  function reset() {
    setClue(null);
    map.stop().fitBounds(boundsFor(level.bounds), {duration:0, padding:16});
  }
  useEffect(() => {
    if (!map) return;
    setHot(null);
    reset();
  },[map,level]);

  // SDK-specific extensions receive the loaded MapLibre instance, not a Leaflet control.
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
    const close = () => setClue(null);
    const popup = new Popup({className:"ml-clue",maxWidth:"230px",offset:14,focusAfterOpen:false})
      .setLngLat(projectZone(map,zone).center).setDOMContent(content).addTo(map);
    popup.on("close",close);
    return () => { popup.off("close",close); popup.remove(); };
  },[map,visible,disableHints,clue,level,items,placed,t]);

  const interactive = !disableHints || !!onZonePress;
  const { place_names, country_names } = preferences.layers;
  const far = !!map && !isShown(place_names, map.getZoom());
  return <>
    <div className={scene ? "map ml-game ml-scene" : "map ml-game"}>
      <div className="ml-canvas" ref={host}/>
      {failed && <p role="alert">{t("This map requires WebGL.")}</p>}
      {map && !scene && <>
        <div className="ml-features">
          {base?.names && isShown(country_names, map.getZoom()) && countryLabels(map,base.names,i18n.language==="zh-CN",visible ? shapes : []).map(({x,y,text},i) =>
            <div className="country-name" key={i} style={{left:x,top:y}}><span>{text}</span></div>)}
          {visible && activeHint && <HintRegion map={map} hint={activeHint}/>}
          {visible && shapes.map(shape => {
            const id = shape.zone.id;
            const press = () => { if (!onZonePress?.(id) && !disableHints) setClue(id); };
            return <Target key={id} {...{shape,placed,renderSvg,t}} hot={hot===id}
              guided={guideZone===id} alone={far} quiet={far && id !== mainZone} disabled={disableHints} press={interactive ? press : undefined}/>;
          })}
        </div>
        <button className="ml-reset" type="button" onClick={reset} title={t("Reset map")} aria-label={t("Reset map")}>⌂</button>
        <details className="ml-layers" open={!collapsed}>
          <summary>{t("Layers")}</summary>
          {base && <select aria-label={t("Layers")} value={base.id} onChange={e=>base.choose(e.target.value)}>
            <option value="osm">OpenStreetMap</option>
            <option value="countries" disabled={base.failed}>{t("World countries")}</option>
          </select>}
          <label><input type="checkbox" checked={visible} onChange={e=>{setClue(null);setVisible(e.target.checked);}}/>{t(targetLabel)}</label>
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
