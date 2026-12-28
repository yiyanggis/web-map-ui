import { gamePreferences, pictureSize } from "../../mapPreferences.js";

// Game data follows Leaflet's [latitude, longitude] order at the public boundary.
export const lngLat = ([lat, lng]) => [lng, lat];
export const boundsFor = bounds => bounds.map(lngLat);

export function projectZone(map, zone, pictures = gamePreferences.drawings.pictures) {
  const points = zone.members.map(item => lngLat(item.center));
  const middle = axis => {
    const values = points.map(p => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const center = [middle(0), middle(1)];
  const { x, y } = map.project(center);
  const shared = points.length > 1;
  // MapLibre's zoom zero world spans 512 pixels, Leaflet's spans 256.
  const zoom = map.getZoom();
  const size = pictureSize(zoom + 1, pictures);
  let rx = points.length * (size + 2) / 2 + 3;
  let ry = size / 2 + 4;
  points.forEach((point, i) => {
    const p = map.project(point);
    const meters = zone.members[i].radius || 0;
    const scale = 512 * 2 ** zoom / 40075017;
    const padding = Math.min(50, meters * scale / Math.cos(point[1] * Math.PI / 180));
    rx = Math.max(rx, Math.abs(x - p.x) + padding);
    ry = Math.max(ry, Math.abs(y - p.y) + padding * .7);
  });
  return { zone, center, x, y, rx, ry: shared ? ry : rx, size, shared };
}

export function hitTest(shapes, placed, x, y) {
  let best = null, nearest = Infinity;
  for (const shape of shapes) {
    const { zone, rx, ry, shared } = shape;
    if (zone.members.every(item => placed[item.id])) continue;
    const dx = Math.abs(x - shape.x), dy = Math.abs(y - shape.y);
    const distance = Math.hypot(dx, dy);
    if ((shared ? dx <= rx && dy <= ry : distance <= rx) && distance < nearest) {
      best = zone.id;
      nearest = distance;
    }
  }
  return best;
}
