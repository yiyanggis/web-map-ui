import countriesUrl from "web-map-assets/maps/countries.geojson?url";
import { preferredMap, rememberMap } from "../mapPreference.js";

// Both backgrounds stay in one style, so a switch preserves game overlays.
export function setupBackground(map, update, host, initial) {
  const lookup = new AbortController(), download = new AbortController();
  let disposed = false, selected, requested = false, failed = false, names = [];
  function choose(id, remember = true, suggested = false) {
    if (disposed) return;
    selected = id;
    if (remember) rememberMap(id);
    const local = id === "countries";
    map.setLayoutProperty("osm", "visibility", local ? "none" : "visible");
    map.setLayoutProperty("land", "visibility", local ? "visible" : "none");
    update({ id, choose, suggested, failed, names: local ? names : [] });
    if (!local || requested) return;
    requested = true;
    fetch(countriesUrl, { signal: download.signal })
      .then(response => {
        if (!response.ok) throw Error("Country map unavailable");
        return response.json();
      })
      .then(data => {
        if (disposed) return;
        names = data.features.map(f => f.properties).sort((a,b) => a.labelrank - b.labelrank);
        map.getSource("countries").setData(data);
        if (selected === "countries") update(prev => ({ ...prev, names }));
      })
      .catch(() => {
        if (disposed) return;
        failed = true;
        if (selected === "countries" && import.meta.env.MODE !== "standalone") choose("osm", false);
        else update(prev => ({ ...prev, failed }));
      });
  }
  const style = getComputedStyle(host);
  const color = (key, fallback) => style.getPropertyValue(key).trim() || fallback;
  map.addSource("osm", { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, maxzoom: 19 });
  map.addLayer({ id: "osm", source: "osm", type: "raster", layout: { visibility: "none" } });
  map.addSource("countries", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addLayer({ id: "land", source: "countries", type: "fill", layout: { visibility: "none" },
    paint: { "fill-color": color("--land", "#c8dfaa"), "fill-outline-color": color("--ink", "#214450") } });
  if (initial) choose(initial, false);
  else preferredMap(lookup).then(({ id, suggested }) => choose(id, false, suggested));
  return () => { disposed = true; lookup.abort(); download.abort(); };
}

export function countryLabels(map, names, chinese, shapes, offsets = [0]) {
  const occupied = [];
  for (const p of names) {
    if (p.labelrank > map.getZoom() + 2) continue;
    const point = map.project([p.label_x, p.label_y]);
    for (const offset of offsets) {
      const x = point.x + offset, y = point.y;
      if (x < 0 || y < 0 || x > map.getContainer().clientWidth || y > map.getContainer().clientHeight) continue;
      const text = (chinese && p.name_zh) || p.name;
      const half = Math.max(24, text.length * (chinese ? 7 : 4));
      if (shapes.some(s => Math.abs(s.x-x)<s.rx+half+42 && Math.abs(s.y-y)<s.ry+32)) continue;
      if (!occupied.some(q => Math.abs(x-q.x) < half+q.half && Math.abs(y-q.y) < 22)) {
        occupied.push({ x, y, half, text });
      }
    }
  }
  return occupied;
}
