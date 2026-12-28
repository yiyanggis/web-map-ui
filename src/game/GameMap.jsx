import { useTranslation, layerLabel } from "../i18n.js";
import { forwardRef, memo, useState, useEffect, useImperativeHandle, useRef } from "react";
import { createPortal } from "react-dom";
import L from "leaflet";
import ReadAloud from "../components/ReadAloud.jsx";
import { setupBasemap } from "./basemap.js";
import { gamePreferences, isShown, pictureSize } from "../mapPreferences.js";

// readAloud(text) is optional. It returns ReadAloud props for an untranslated clue, and adds a button to the clue bubble.
// preferences come from the project's map_preferences.json. They must stay the same object.
// Circular targets accept one item. Shared targets accept several in any order.
const GameMap = forwardRef(function GameMap({ items, placed, level, hint, guideZone, disableHints = false, renderSvg, targetLabel, collapsed = false, onZonePress, onMapProgress, addOverlay, readAloud, preferences = gamePreferences }, ref) {
  const { t } = useTranslation();
  const [base, setBase] = useState(null);
  const el = useRef(null);
  const map = useRef(null);
  const controls = useRef(null);
  const layer = useRef(null);
  const zones = useRef({});
  const popup = useRef(null);
  const hot = useRef(null);
  const [bubble, setBubble] = useState(null);   // the open clue: { id, tools }
  const progress = useRef(onMapProgress);
  progress.current = onMapProgress;
  const zonePress = useRef(onZonePress);
  zonePress.current = onZonePress;
  const interactive = !disableHints || !!onZonePress;
  const placedRef = useRef(placed);
  placedRef.current = placed;

  function isFull(zone) {
    return zone.members.every(({ id }) => placedRef.current[id]);
  }

  // The clue for a zone, before translation. Null when there is nothing left to find.
  function clueFor(id) {
    if (!items) return level.zones[id].areaHint || null;
    const item = items.find(entry => entry.zoneId === id && !placed[entry.id]);
    return item ? item.hint?.clue || item.desc || item.range || level.zones[id].l : null;
  }

  function sync() {
    for (const [key, zone] of Object.entries(zones.current)) {
      const shape = zone.target.getElement();
      shape?.classList.toggle("done", isFull(zone));
      shape?.classList.toggle("hot", hot.current === key && !isFull(zone));
      for (const [id, slot] of zone.slots) {
        const icon = placedRef.current[id]?.icon ?? "";
        if (slot.dataset.icon !== icon) {
          slot.dataset.icon = icon;
          slot.innerHTML = icon ? renderSvg(icon, true) : "";
        }
      }
    }
  }

  useImperativeHandle(ref, () => ({
    openZoneHint(id) { zones.current[id]?.showClue(); },
    closeZoneHint() { popup.current?.close(); },
    zoneAt(clientX, clientY) {
      const m = map.current;
      if (!m || !m.hasLayer(layer.current)) return null;
      const r = m.getContainer().getBoundingClientRect();
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
      const point = m.mouseEventToContainerPoint({ clientX, clientY });
      const latlng = m.containerPointToLatLng(point);
      let best = null, nearest = Infinity;
      for (const [key, zone] of Object.entries(zones.current)) {
        if (isFull(zone)) continue;
        const distance = point.distanceTo(m.latLngToContainerPoint(zone.c));
        const inside = zone.shared
          ? zone.target.getBounds().contains(latlng)
          : distance <= zone.target.getRadius();
        if (inside && distance < nearest) {
          best = key;
          nearest = distance;
        }
      }
      return best;
    },
    setHot(key) { hot.current = key; sync(); }
  }));

  useEffect(() => {
    const m = L.map(el.current, {
      minZoom: preferences.map.min_zoom, maxZoom: preferences.map.max_zoom, zoomSnap: 0.5, attributionControl: false,
      maxBounds: [[-88, -220], [88, 220]], maxBoundsViscosity: 0.8
    });

    map.current = m;

    const zoneLayer = L.layerGroup().addTo(m);
    controls.current = L.control.layers({}, { [layerLabel(targetLabel)]: zoneLayer }, { collapsed, position: "topright" }).addTo(m);

    const disposeBase = setupBasemap(m, controls.current, setBase, stage => progress.current?.(stage), preferences.map.start_background);
    layer.current = zoneLayer;
    m.on("overlayadd", sync);
    const showNames = () => {
      for (const [name, layer] of Object.entries({ place: preferences.layers.place_names, country: preferences.layers.country_names })) {
        m.getContainer().classList.toggle(`no-${name}-names`, !isShown(layer, m.getZoom()));
      }
    };
    m.on("zoomend", showNames);
    m.whenReady(showNames);

    const onResize = () => m.invalidateSize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      disposeBase();
      m.remove();
      map.current = null;
      zones.current = {};
    };
  }, [targetLabel, collapsed, preferences]);

  useEffect(() => {
    return addOverlay?.(map.current, controls.current, level.id);
  }, [level.id, addOverlay, targetLabel, collapsed, preferences]);

  useEffect(() => {
    const m = map.current;
    const group = layer.current;
    const clue = L.popup({ className: "zone-clue", maxWidth: Math.min(230, m.getSize().x - 70), offset: [0, -12] });
    popup.current = clue;
    clue.on("remove", () => setBubble(null));
    group.clearLayers();
    zones.current = {};
    hot.current = null;
    if (Number.isFinite(m.getZoom())) m.stop();
    m.fitBounds(level.bounds, { animate: false, padding: [12, 20] });

    for (const { id, members, l, labelSide } of Object.values(level.zones)) {
      const area = L.latLngBounds(members.map(t => t.center));
      const c = area.getCenter();
      const shared = members.length > 1;
      const options = { className: "zone", interactive, bubblingMouseEvents: false };
      const target = shared ? L.rectangle(area, options) : L.circleMarker(c, options);
      const pinContent = L.DomUtil.create("div", "pin");
      const row = L.DomUtil.create("div", "residents", pinContent);
      const slots = new Map(members.map(member => [
        member.id, L.DomUtil.create("span", "resident", row)
      ]));
      const label = L.DomUtil.create("span", "t", pinContent);
      label.textContent = l;
      if (labelSide) label.classList.add("label-" + labelSide);
      const pin = L.marker(c, {
        icon: L.divIcon({ className: "pinw", iconSize: [0, 0], html: pinContent }),
        interactive: false, keyboard: false
      });
      const box = L.DomUtil.create("div");
      const content = L.DomUtil.create("div", "", box);
      const tools = L.DomUtil.create("div", "clue-tools", box);
      content.setAttribute("role", "status");
      const heading = L.DomUtil.create("strong", "", content);
      const message = L.DomUtil.create("div", "", content);
      function showClue() {
        if (disableHints) return;
        clue.setLatLng(c).setContent(box).openOn(m);
        setBubble({ id, tools });
      }
      function activateZone() {
        if (!zonePress.current?.(id)) showClue();
      }
      if (!interactive) {
        label.style.pointerEvents = "none";
      } else {
        target.on("click", activateZone);
        target.on("remove", () => clue.close());
        label.tabIndex = 0;
        label.setAttribute("role", "button");
        L.DomEvent.disableClickPropagation(label);
        label.addEventListener("click", activateZone);
        label.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            activateZone();
          }
        });
      }
      zones.current[id] = { c, members, shared, target, row, label, labelSide, slots, pin, heading, message, showClue };
    }

    function sizeTargets() {
      for (const zone of Object.values(zones.current)) {
        const { c, shared, target, members, row, label, labelSide } = zone;
        const middle = m.project(c);
        const size = pictureSize(m.getZoom(), preferences.drawings.pictures);
        row.style.setProperty("--slot", size + "px");
        let halfWidth = members.length * (size + 2) / 2 + 3;
        let halfHeight = size / 2 + 4;
        // Cover each member's original location and leave room for all icons.
        for (const member of members) {
          const offset = m.project(member.center).subtract(middle);
          const scale = m.options.crs.scale(m.getZoom()) / 40075017;
          const padding = Math.min(50, member.radius * scale / Math.cos(member.center[0] * Math.PI / 180));
          halfWidth = Math.max(halfWidth, Math.abs(offset.x) + padding);
          halfHeight = Math.max(halfHeight, Math.abs(offset.y) + padding * 0.7);
        }
        if (shared) {
          const delta = L.point(halfWidth, halfHeight);
          target.setBounds([m.unproject(middle.subtract(delta)), m.unproject(middle.add(delta))]);
        } else {
          halfHeight = halfWidth;
          target.setRadius(halfWidth);
        }
        if (labelSide === "left" || labelSide === "right") {
          label.style.left = (labelSide === "left" ? -1 : 1) * (halfWidth + 4) + "px";
        } else {
          label.style.top = (labelSide === "above" ? -halfHeight - 21 : halfHeight + 3) + "px";
        }
      }
    }
    sizeTargets();
    for (const { target, pin } of Object.values(zones.current)) {
      group.addLayer(target).addLayer(pin);
    }
    m.on("zoomend", sizeTargets);
    sync();
    progress.current?.("zones");
    return () => { clue.close(); m.off("zoomend", sizeTargets); };
  }, [level, targetLabel, collapsed, disableHints, interactive, preferences]);

  useEffect(() => {
    if (!hint) return;
    const m = map.current;
    const targets = layer.current;
    if (!m.hasLayer(targets)) targets.addTo(m);
    const region = L.rectangle(hint.bounds, {
      interactive: false, className: "hint-region",
      color: "#995000", weight: 3, fillColor: "#ffd338", fillOpacity: 0.36
    }).addTo(targets).bringToBack();
    if (!m.getBounds().contains(region.getBounds())) {
      m.fitBounds(level.bounds, { animate: false, padding: [12, 20] });
    }
    return () => targets.removeLayer(region);
  }, [hint, level, targetLabel, collapsed, preferences]);

  useEffect(() => {
    for (const [id, zone] of Object.entries(zones.current)) {
      const place = t(level.zones[id].l);
      zone.label.textContent = place;
      if (disableHints) { zone.label.setAttribute("aria-label", place); continue; }
      zone.label.setAttribute("aria-label", t("Hint for {{place}}", { place }));
      zone.heading.textContent = place;
      const clue = clueFor(id);
      zone.message.textContent = clue ? t(clue) : items ? t("You matched everything here!") : "";
    }
    for (const [selector, key] of [
      [".leaflet-control-zoom-in", "Zoom in"],
      [".leaflet-control-zoom-out", "Zoom out"],
      [".leaflet-control-layers-toggle", "Layers"]
    ]) {
      const button = el.current.querySelector(selector);
      if (button) {
        button.title = t(key);
        button.setAttribute("aria-label", t(key));
      }
    }
    if (popup.current?.isOpen()) popup.current.update();
  }, [level, items, placed, t, targetLabel, collapsed, disableHints, preferences]);

  // The bubble grew by a button, so place it again.
  useEffect(() => { if (bubble && readAloud) popup.current?.update(); }, [bubble]);

  useEffect(() => {
    if (!guideZone) return;
    const target = zones.current[guideZone]?.target;
    if (!target) return;
    const highlight = () => target.getElement()?.classList.add("guide-target");
    target.on("add", highlight);
    highlight();
    return () => {
      target.off("add", highlight);
      target.getElement()?.classList.remove("guide-target");
    };
  }, [guideZone, level, targetLabel, collapsed, preferences]);

  useEffect(() => { sync(); popup.current?.close(); }, [placed, hint]);

  return (
    <>
      <div ref={el} className="map" />
      {readAloud && bubble && level.zones[bubble.id] && clueFor(bubble.id)
        && createPortal(<ReadAloud {...readAloud(clueFor(bubble.id))} />, bubble.tools)}
      <div className="credit" aria-live="polite">
        {base?.suggested && (
          <div className="map-suggestion">
            {t("World countries is recommended for your region.")}
            <button type="button" onClick={() => base.choose("countries")}>{t("Keep this map")}</button>
            <button type="button" onClick={() => base.choose("osm")}>{t("Use OpenStreetMap")}</button>
          </div>
        )}
        {base?.failed && t("Country map unavailable.") + " "}
        {base?.id === "osm" && <>{t("Map data")} &copy; <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap contributors")}</a></>}
        {base?.id === "countries" && t("World countries (local GeoJSON)")}
      </div>
    </>
  );
});

export default memo(GameMap);
