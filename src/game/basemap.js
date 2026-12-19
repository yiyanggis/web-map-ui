import i18n, { layerLabel } from "../i18n.js";
import L from "leaflet";
import countriesUrl from "web-map-assets/maps/countries.geojson?url";

const key = "map-games.basemap";
const choices = ["osm", "countries"];

async function preferredMap(controller) {
  try {
    const saved = localStorage.getItem(key);
    if (choices.includes(saved)) return { id: saved };
  } catch { /* Storage can be disabled. */ }

  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const response = await fetch("/api/map-preference", {
      signal: controller.signal, cache: "no-store", credentials: "omit"
    });
    if (response.ok && (await response.json()).basemap === "countries") {
      return { id: "countries", suggested: true };
    }
  } catch { /* Static deployments can run without the country lookup. */ }
  finally { clearTimeout(timeout); }
  return { id: "osm" };
}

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

export function setupBasemap(map, control, report) {
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 6 });
  const countries = L.layerGroup();
  const lookup = new AbortController();
  const download = new AbortController();
  let disposed = false;
  let selected;
  let loading = false;
  let suggestion = false;

  function activate(id, remember = false) {
    selected = id;
    if (remember) {
      suggestion = false;
      try { localStorage.setItem(key, id); } catch { /* Keep the in-page choice. */ }
    }
    const local = id === "countries";
    map.removeLayer(local ? tiles : countries);
    const layer = local ? countries : tiles;
    if (!map.hasLayer(layer)) layer.addTo(map);
    report({ id, suggested: suggestion, choose: choice => activate(choice, true) });
    if (local && !loading) {
      loading = true;
      fetch(countriesUrl, { signal: download.signal })
        .then(response => {
          if (!response.ok) throw new Error("Country map unavailable");
          return response.json();
        })
        .then(data => {
          if (!disposed) countries.addLayer(countryLayer(map, data));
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

  preferredMap(lookup).then(({ id, suggested }) => {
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
