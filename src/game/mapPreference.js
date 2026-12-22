const key = "map-games.basemap";
const choices = ["osm", "countries"];

export async function preferredMap(controller) {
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

export function rememberMap(id) {
  try { localStorage.setItem(key, id); } catch { /* Keep the in-page choice. */ }
}
