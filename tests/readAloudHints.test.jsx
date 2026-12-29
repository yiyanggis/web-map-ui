import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";
import GameMap from "../src/game/maplibre/MapLibreGameMap.jsx";
import Tray from "../src/game/Tray.jsx";

vi.mock("../src/game/maplibre/basemap.js", () => ({ setupBackground: vi.fn() }));
vi.mock("maplibre-gl", () => ({
  NavigationControl: class {},
  Map: class {
    touchZoomRotate = { disableRotation() {} };
    keyboard = { disableRotation() {} };
    once(event, callback) { if (event === "load") callback(); }
    addControl() {}
    on() {}
    off() {}
    remove() {}
    stop() { return this; }
    fitBounds() {}
    getZoom() { return 2; }
    project() { return {x:100,y:100}; }
  },
  Popup: class {
    setLngLat() { return this; }
    setDOMContent(node) { this.node = node; return this; }
    addTo() { document.body.append(this.node); return this; }
    on() {}
    off() {}
    remove() { this.node.remove(); }
  }
}));

beforeAll(() => vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }));
const readAloud = text => ({ src: "/" + text.length + ".mp3", text });
const item = { id: "lion", icon: "lion", n: "Lion", hint: { clue: "I roam the grasslands." } };

test("cards read their clue without picking up the card or opening the map hint", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const onPointerDown = vi.fn(), onHint = vi.fn();
  const props = { items: [item], Icon: () => null, label: "animals", onPointerDown, onHint };
  const { rerender } = render(<Tray {...props} readAloud={readAloud} />);
  const button = screen.getByRole("button", { name: "Read to me: Lion" });
  fireEvent.pointerDown(button, { pointerType: "mouse" });
  await act(async () => { fireEvent.click(button); });
  expect(play.mock.contexts[0].src).toContain("/22.mp3");
  expect(onPointerDown).not.toHaveBeenCalled();
  expect(onHint).not.toHaveBeenCalled();
  rerender(<Tray {...props} />);
  expect(screen.queryByRole("button", { name: /Read to me/ })).toBeNull();
});

test("the clue bubble has a button only when the game asks for one", () => {
  const level = { id: "x", bounds: [[-20, -20], [20, 20]], zones: {
    a: { id: "a", l: "Savanna", areaHint: "Tall grasses grow here.", members: [{ id: "lion", center: [0, 0], radius: 1000 }] } } };
  const props = { level, placed: {}, renderSvg: () => "", targetLabel: "Targets" };
  const { rerender, unmount } = render(<GameMap {...props} readAloud={readAloud} />);
  fireEvent.click(screen.getByRole("button", { name: "Hint for Savanna" }));
  expect(screen.getByText("Tall grasses grow here.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Read to me" })).toBeInTheDocument();
  rerender(<GameMap {...props} />);
  expect(screen.queryByRole("button", { name: "Read to me" })).toBeNull();
  unmount();
});
