import { boundsFor, projectZone } from "./geometry.js";

// MapLibre clears its WebGL buffer after each frame. Copy it during render,
// then composite the same SVG residents that the game draws in its DOM layer.
async function icon(markup) {
  // Game renderers provide inline SVG fragments, sometimes without xmlns.
  const root = new DOMParser().parseFromString(markup, "text/html").querySelector("svg");
  root.setAttribute("width", "160");
  root.setAttribute("height", "160");
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(root));
  await image.decode();
  return image;
}

function frame(map, signal, draw) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      map.off("render", render);
      map.off("remove", abort);
      signal.removeEventListener("abort", abort);
    };
    function abort() {
      cleanup();
      reject(new Error("Map unavailable"));
    }
    function render() {
      if (!map.loaded() || !map.areTilesLoaded()) return;
      cleanup();
      try { resolve(draw()); } catch (error) { reject(error); }
    }
    const timer = setTimeout(abort, 10000);
    map.on("render", render);
    map.on("remove", abort);
    signal.addEventListener("abort", abort);
    map.triggerRepaint();
  });
}

// Only the invitation badges move. The game targets stay at their map coordinates.
export function spaceBadges(badges, width, height, size) {
  const edge = size / 2 + 6;
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const [i, a] of badges.entries()) {
      for (const b of badges.slice(i + 1)) {
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= size + 3) continue;
        const shift = (size + 4 - distance) / 2;
        const x = distance ? dx / distance : 1;
        const y = distance ? dy / distance : 0;
        for (const [badge, sign] of [[a,-1], [b,1]]) {
          badge.x = Math.max(edge, Math.min(width-edge, badge.x + sign * x * shift));
          badge.y = Math.max(edge, Math.min(height-edge, badge.y + sign * y * shift));
        }
        changed = true;
      }
    }
    if (!changed) break;
  }
  return badges;
}

function compose(map, level, images, attribution) {
  const source = map.getCanvas();
  const width = source.clientWidth, height = source.clientHeight;
  const zones = Object.values(level.zones).map(zone => projectZone(map, zone));
  // Frame the whole group on both portrait phones and wide desktop maps.
  const xs = zones.map(z => z.x), ys = zones.map(z => z.y);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const w = Math.min(width, Math.max(height * 1.25, (xMax - xMin) * 1.18 + 60));
  const h = Math.min(height, Math.max(w * 0.58, yMax - yMin + 100));
  const cropX = Math.max(0, Math.min(width - w, (xMin + xMax - w) / 2));
  const top = Math.max(0, Math.min(height - h, (yMin + yMax - h) / 2));
  const scale = 1200 / w;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = getComputedStyle(map.getContainer()).getPropertyValue("--sea").trim() || "#b5dce6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, cropX * source.width / width, top * source.height / height,
    w * source.width / width, h * source.height / height,
    0, 0, canvas.width, canvas.height);

  const size = Math.max(62, Math.min(84, 36 * scale));
  const badges = zones.flatMap(({ x, y, zone }) => {
    const residents = zone.members.map(member => images.get(member.id)).filter(Boolean);
    const start = Math.max(8, Math.min(canvas.width - size * residents.length - 8, (x - cropX) * scale - size * residents.length / 2));
    const row = Math.max(8, Math.min(canvas.height - size - 8, (y - top) * scale - size / 2));
    return residents.map((image, i) => ({ image, x:start + (i+.5)*size, y:row + size/2 }));
  });
  for (const { image, x, y } of spaceBadges(badges, canvas.width, canvas.height, size)) {
    const left = x - size/2, row = y - size/2;
    ctx.save();
    ctx.shadowColor = "#0c294d66";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#fffdf3";
    ctx.beginPath();
    ctx.arc(left + size/2, row + size/2, size/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(image, left + size*.08, row + size*.08, size*.84, size*.84);
  }
  return { canvas, attribution };
}

export async function captureMap({ map, level, placed, renderSvg, base }, signal) {
  if (!map || !base || !Object.keys(placed).length) throw new Error("No finished map");
  const images = new Map(await Promise.all(Object.entries(placed).map(async ([id, item]) =>
    [id, await icon(renderSvg(item.icon, false))])));
  signal.throwIfAborted();
  // A last hint may have zoomed into just one target. Frame the entire round
  // under the modal, then restore the player's zoom, position and tray padding.
  map.stop();
  const original = { center: map.getCenter(), zoom: map.getZoom(), padding: map.getPadding() };
  const attribution = base.id === "osm" ? "© OpenStreetMap contributors · openstreetmap.org/copyright" : "Natural Earth";
  try {
    map.setPadding({ top:0, bottom:0, left:0, right:0 });
    map.fitBounds(boundsFor(level.bounds), { padding:32, duration:0 });
    return await frame(map, signal, () => compose(map, level, images, attribution));
  } finally {
    if (map.getContainer().isConnected) map.jumpTo(original);
  }
}
