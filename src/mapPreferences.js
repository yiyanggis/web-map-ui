// Reads a project's data/map_preferences.json: settings of its map that anybody can change in a text editor.
// `usual` holds every setting with its usual value. A value that cannot be used falls back to that one,
// and the browser console says which.

const zoom = v => v >= -2 && v <= 24;
const rules = [
  [/_zoom$/, zoom, "a number from -2 to 24"],
  [/opacity$/, v => v >= 0 && v <= 1, "a number from 0 to 1"],
  [/^pitch$/, v => v >= 0 && v <= 85, "a number from 0 to 85"],
  [/^bearing$/, v => v >= -360 && v <= 360, "a number from -360 to 360"],
  [/^(scale|.*_px|height_times)$/, v => v >= .05, "a number of 0.05 or more"]
];
const pairs = [["min_zoom", "max_zoom"], ["min_px", "max_px"]];

/** Says what is wrong with a value, or nothing. */
function problem(section, key, value, usual, choices) {
  if (choices[key]) return choices[key].includes(value) ? "" : "one of " + choices[key].join(", ");
  if (typeof usual === "boolean") return typeof value === "boolean" ? "" : "true or false";
  if (typeof usual === "string") return /^#[0-9a-f]{6}$/i.test(value) ? "" : "a colour like #1f4e96";
  // The map itself always has limits. A layer or a drawing can go without.
  if (value === null) return usual === null || section !== "map" && /^(min|max)_/.test(key) ? "" : "a number";
  const [, fits, words] = rules.find(([name]) => name.test(key)) ?? [, v => v >= 0, "a number of 0 or more"];
  return typeof value === "number" && Number.isFinite(value) && fits(value) ? "" : words;
}
const isGroup = value => typeof value === "object" && value !== null && !Array.isArray(value);

export function readMapPreferences(file, usual, choices = {}) {
  const warn = text => console.warn("Map preferences: " + text);
  function read(part, normal, path) {
    const result = structuredClone(normal), section = path.at(-1);
    if (!isGroup(part)) { warn(`${path.join(" > ") || "the file"} should be a group in { }`); return result; }
    for (const [key, value] of Object.entries(part)) {
      const name = [...path, key].join(" > ");
      if (!Object.hasOwn(normal, key)) { warn(`there is no setting ${name}`); continue; }
      if (isGroup(normal[key])) { result[key] = read(value, normal[key], [...path, key]); continue; }
      const wanted = problem(section, key, value, normal[key], choices);
      if (wanted) warn(`${name} should be ${wanted}, not ${JSON.stringify(value)}`);
      else result[key] = value;
    }
    for (const [low, high] of pairs) {
      if (result[low] == null || result[high] == null || result[low] < result[high]) continue;
      warn(`${[...path, low].join(" > ")} should be below ${high}`);
      result[low] = normal[low];
      result[high] = normal[high];
    }
    return result;
  }
  return read(file, usual, []);
}

/** Whether a layer shows at this zoom: from min_zoom up to max_zoom. */
export const inZoom = ({ min_zoom = null, max_zoom = null }, zoom) => (min_zoom === null || zoom >= min_zoom) && (max_zoom === null || zoom < max_zoom);
export const isShown = (layer, zoom) => layer.show_at_start !== false && inZoom(layer, zoom);

const always = { show_at_start: true, min_zoom: null, max_zoom: null };
/** The usual settings of GameMap. Zoom 0 shows the whole world in 256 pixels. */
export const gamePreferences = {
  map: { min_zoom: 0, max_zoom: 6, start_background: "auto" },
  layers: { place_names: always, country_names: always },
  drawings: { pictures: { scale: 1, min_px: 22, max_px: 42 } }
};
export const gameChoices = { start_background: ["auto", "osm", "countries"] };

/** The width of a picture on a game map, in pixels. `zoom` counts as in GameMap. */
export const pictureSize = (zoom, { scale, min_px, max_px }) => Math.max(min_px ?? 0, Math.min(max_px ?? Infinity, 8 * zoom + 4)) * scale;
