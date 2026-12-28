import i18n, { layerLabel } from "../i18n.js";
import L from "leaflet";
import countriesUrl from "web-map-assets/maps/countries.geojson?url";

import { preferredMap, rememberMap } from "./mapPreference.js";

function countryLayer(map, data) {
  const pane = map.createPane("countries");
  pane.style.zIndex = "250";
  pane.style.pointerEvents = "none";
  const land = L.geoJSON(data, {
    pane: "countries", interactive: false,
    style: { color: "var(--ink)", weight: 1, opacity: 0.42, fillColor: "var(--land)", fillOpacity: 1 }
  });
  const labels = L.layerGroup();
  const layer = L.layerGroup([land, labels]);
  const names = data.features.map(f => f.properties).sort((a, b) => a.labelrank - b.labelrank);


  function drawNames() {
    const chinese = i18n.language === "zh-CN";
    labels.clearLayers();
    const occupied = [];
    const zoom = map.getZoom();
    for (const p of names) {
      if (p.labelrank > zoom + 1) continue;
      const center = [p.label_y, p.label_x];
      if (!map.getBounds().contains(center)) continue;
      const name = (chinese && p.name_zh) || p.name;
      const point = map.latLngToContainerPoint(center);
      const radius = L.point(Math.max(24, name.length * (chinese ? 7 : 4)), 11);
      const box = L.bounds(point.subtract(radius), point.add(radius));
      if (occupied.some(other => other.intersects(box))) continue;
      occupied.push(box);
      const text = document.createElement("span");
      text.textContent = name;
      L.marker(center, {
        pane: "countries", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "country-name", html: text, iconSize: [0, 0] })
      }).addTo(labels);
    }
  }
  layer.on("add", () => {
    drawNames();
    map.on("moveend", drawNames);
    i18n.on("languageChanged", drawNames);
  });
  layer.on("remove", () => {
    map.off("moveend", drawNames);
    i18n.off("languageChanged", drawNames);
  });
  return layer;
}

export function setupBasemap(map, control, report, progress, initial) {
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 24, maxNativeZoom: 19 });
  const countries = L.layerGroup();
  const lookup = new AbortController();
  const download = new AbortController();
  let disposed = false;
  let selected;
  let loading = false;
  let suggestion = false;

  let tileFailed = false;
  tiles.on("loading", () => {
    tileFailed = false;
    if (!disposed && selected === "osm") progress?.("osm");
  });
  tiles.on("tileerror", () => { tileFailed = true; });
  tiles.on("load", () => {
    if (!disposed && selected === "osm") progress?.(tileFailed ? "partial" : "base");
  });

  function activate(id, remember = false) {
    selected = id;
    if (remember) {
      suggestion = false;
      rememberMap(id);
    }
    const local = id === "countries";
    map.removeLayer(local ? tiles : countries);
    const layer = local ? countries : tiles;
    if (!map.hasLayer(layer)) layer.addTo(map);
    report({ id, suggested: suggestion, choose: choice => activate(choice, true) });
    if (local && !loading) {
      loading = true;
      progress?.("countries");
      fetch(countriesUrl, { signal: download.signal })
        .then(response => {
          if (!response.ok) throw new Error("Country map unavailable");
          return response.json();
        })
        .then(data => {
          if (disposed) return;
          countries.addLayer(countryLayer(map, data));
          if (selected === "countries") progress?.("base");
        })
        .catch(() => {
          if (disposed) return;
          control.removeLayer(countries);
          if (selected === "countries") {
            suggestion = false;
            activate("osm");
            report({ id: "osm", failed: true });
          }
        });
    }
  }

  preferredMap(lookup, initial).then(({ id, suggested }) => {
    if (disposed) return;
    suggestion = suggested;
    activate(id);
    control.addBaseLayer(tiles, "OpenStreetMap");
    control.addBaseLayer(countries, layerLabel("World countries"));
    map.on("baselayerchange", onChange);
  });

  function onChange({ layer }) {
    const id = layer === tiles ? "osm" : "countries";
    if (id !== selected) activate(id, true);
  }

  return () => {
    disposed = true;
    lookup.abort();
    download.abort();
    map.off("baselayerchange", onChange);
  };
}
