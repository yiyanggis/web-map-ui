import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import "./language.js";
import { createHouseScene } from "../src/house/scene.js";
import { HouseView, animals, makeHouse } from "../src/house/index.js";

vi.mock("../src/house/scene.js", () => ({ createHouseScene: vi.fn() }));
const house = { width: 26, depth: 18, wall: 3.8, lowWall: 1, partition: 1.3, door: 3 };
const rooms = [
  { id: "turtle", name: "Box turtle", fact: "It shuts like a box.", x: 0, z: -5.75, w: 10, d: 6.5, floor: "#b79a63" },
  { id: "empty", name: "Empty room", x: 0, z: 5.75, w: 10, d: 6.5, floor: "#b79a63" }
];
const scene = { update: vi.fn(), dispose: vi.fn() };
beforeEach(() => {
  vi.clearAllMocks();
  createHouseScene.mockReturnValue(scene);
});

test("opens the roof, visits a room and closes again", async () => {
  const user = userEvent.setup(), onRoom = vi.fn();
  render(<HouseView title="Reptile House" house={house} rooms={rooms} onRoom={onRoom} />);
  expect(screen.getByRole("button", { name: "Low walls" })).toBeDisabled();
  await user.click(within(screen.getByRole("navigation", { name: "Rooms" })).getByRole("button", { name: "Box turtle" }));
  expect(scene.update).toHaveBeenLastCalledWith({ open: true, low: true, level: 0, room: "turtle" });
  expect(onRoom).toHaveBeenLastCalledWith("turtle");
  expect(screen.getByText("It shuts like a box.")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Put the roof back" }));
  expect(scene.update).toHaveBeenLastCalledWith({ open: false, low: true, level: 0, room: null });
  expect(screen.queryByText("It shuts like a box.")).toBeNull();
});

test("cleans up its scene and does not rebuild it on every render", () => {
  const { rerender, unmount } = render(<HouseView title="Reptile House" house={house} rooms={rooms} />);
  rerender(<HouseView title="Reptile House" house={house} rooms={rooms} note="Made up" />);
  expect(createHouseScene).toHaveBeenCalledTimes(1);
  unmount();
  expect(scene.dispose).toHaveBeenCalledTimes(1);
});

test("explains when 3D is not available", () => {
  createHouseScene.mockImplementation(() => { throw Error("No WebGL"); });
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(<HouseView title="Reptile House" house={house} rooms={rooms} />);
  expect(screen.getByRole("alert")).toHaveTextContent("This 3D view requires WebGL.");
  console.error.mockRestore();
});

const levels = [
  { id: "ground", name: "Ground floor", rooms },
  { id: "upper", rooms: [{ ...rooms[1], id: "tank", name: "Fish tank", tank: true }, { ...rooms[0], id: "nursery", name: "Nursery", fact: "Small turtles.", animal: "turtle", scale: .5 }] }
];

test("shows the top floor first and steps through the levels", async () => {
  const user = userEvent.setup();
  render(<HouseView title="Reptile House" house={house} levels={levels} />);
  const list = within(screen.getByRole("navigation", { name: "Rooms" }));
  const ground = screen.getByRole("button", { name: "Ground floor" }), upper = screen.getByRole("button", { name: "Floor 2" });
  await user.click(screen.getByRole("button", { name: "Open the roof" }));
  expect(scene.update).toHaveBeenLastCalledWith({ open: true, low: true, level: 1, room: null });
  expect(upper).toHaveAttribute("aria-pressed", "true");
  await user.click(list.getByRole("button", { name: "Nursery" }));
  expect(screen.getByText("Small turtles.")).toBeVisible();
  await user.click(ground);
  expect(scene.update).toHaveBeenLastCalledWith({ open: true, low: true, level: 0, room: null });
  expect(screen.queryByText("Small turtles.")).toBeNull();
  expect(list.queryByRole("button", { name: "Nursery" })).toBeNull();
  expect(list.getByRole("button", { name: "Box turtle" })).toBeVisible();
});

test("a house with one floor has no floor buttons", () => {
  render(<HouseView title="Reptile House" house={house} rooms={rooms} />);
  expect(screen.queryByRole("group", { name: "Floors" })).toBeNull();
});

test("the model lifts off its roof and upper level, and lowers walls one level at a time", () => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const model = makeHouse({ house, levels, animals, sign: "Reptile House" });
  const roof = model.root.getObjectByName("roof"), [ground, upper] = model.floors;
  const seen = level => [level.group.visible, level.interior.visible, level.trim.visible];
  model.pose({ open: 0, away: [0, 0], low: [0, 0] });
  expect([roof.visible, ...seen(ground), ...seen(upper)]).toEqual([true, true, false, true, true, false, true]);
  model.pose({ open: 1, away: [0, 0], low: [0, 1] });
  expect([roof.visible, ...seen(ground), ...seen(upper)]).toEqual([false, true, false, true, true, true, false]);
  expect(upper.walls.scale.y * house.wall).toBeCloseTo(1);
  expect(ground.walls.scale.y).toBe(1);
  model.pose({ open: 1, away: [0, 1], low: [1, 0] });
  expect([...seen(ground), upper.group.visible]).toEqual([true, true, false, false]);
  expect(() => model.move(3)).not.toThrow();
  HTMLCanvasElement.prototype.getContext.mockRestore();
});
