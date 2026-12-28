import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { gameChoices, gamePreferences, inZoom, isShown, pictureSize, readMapPreferences } from "../src/mapPreferences.js";

const usual = { ...gamePreferences, view: { pitch: 60, bearing: -20 }, colours: { trail: "#b5341c" } };
let warn;
beforeEach(() => { warn = vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => warn.mockRestore());
const read = file => readMapPreferences(file, usual, gameChoices);

test("an empty file gives the usual settings", () => {
  expect(read({})).toEqual(usual);
  expect(warn).not.toHaveBeenCalled();
});
test("good values are used and the rest stays usual", () => {
  const result = read({ map: { max_zoom: 8, start_background: "osm" }, layers: { place_names: { show_at_start: false, min_zoom: 2 } },
    drawings: { pictures: { max_px: null } }, colours: { trail: "#00FF00" } });
  expect(result.map).toEqual({ min_zoom: 0, max_zoom: 8, start_background: "osm" });
  expect(result.layers).toEqual({ place_names: { show_at_start: false, min_zoom: 2, max_zoom: null }, country_names: usual.layers.country_names });
  expect(result.drawings.pictures).toEqual({ scale: 1, min_px: 22, max_px: null });
  expect(result.colours.trail).toBe("#00FF00");
  expect(warn).not.toHaveBeenCalled();
  expect(usual.map.max_zoom).toBe(6);
});
test("each mistake falls back and is named", () => {
  expect(read({ map: { min_zoom: null, max_zoom: "7", start_background: "moon" }, layers: { place_names: { show_at_start: "yes" }, roads: {} },
    drawings: { pictures: { scale: -1 } }, view: { pitch: 90 }, colours: { trail: "red" } })).toEqual(usual);
  const said = warn.mock.calls.map(([text]) => text);
  expect(said).toHaveLength(8);
  expect(said).toContain('Map preferences: map > max_zoom should be a number from -2 to 24, not "7"');
  expect(said).toContain("Map preferences: there is no setting layers > roads");
});
test("limits that are the wrong way round, and a wrong group, fall back", () => {
  expect(read({ map: { min_zoom: 5, max_zoom: 3 }, layers: [], drawings: { pictures: { min_px: 90 } } })).toEqual(usual);
  expect(warn).toHaveBeenCalledTimes(3);
  expect(read(null)).toEqual(usual);
});
test("a layer shows from min_zoom up to max_zoom", () => {
  expect([1.9, 2, 3.9, 4].map(z => inZoom({ min_zoom: 2, max_zoom: 4 }, z))).toEqual([false, true, true, false]);
  expect(inZoom({}, 9)).toBe(true);
  expect(isShown({ show_at_start: false, min_zoom: null, max_zoom: null }, 9)).toBe(false);
});
test("pictures keep their usual sizes", () => {
  const { pictures } = gamePreferences.drawings;
  expect([0, 3, 6].map(z => pictureSize(z, pictures))).toEqual([22, 28, 42]);
  expect(pictureSize(6, { scale: 2, min_px: null, max_px: null })).toBe(104);
});
