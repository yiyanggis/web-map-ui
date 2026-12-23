import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fireEvent, render, renderHook, screen, act } from "@testing-library/react";
import { GuidedTray, useBeginnerGuide } from "../src/game/BeginnerGuide.jsx";

beforeEach(() => {
  const storage = new Map();
  vi.stubGlobal("localStorage", { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) });
});

afterEach(() => {

  vi.unstubAllGlobals();
});

test("production remembers either answer separately for each game, development respects the solo choice", () => {
  for (const [game, accepted] of [["animals", false], ["landmarks", true]]) {
    const first = renderHook(() => useBeginnerGuide(game, false));
    expect(first.result.current.asking).toBe(true);
    act(() => first.result.current.choose(accepted));
    expect(first.result.current.active).toBe(accepted);
    first.unmount();
    expect(renderHook(() => useBeginnerGuide(game, false)).result.current.asking).toBe(false);
    expect(renderHook(() => useBeginnerGuide(game, true)).result.current.asking).toBe(accepted);
  }
});

test("playing solo in development suppresses future prompts but allows manual help", () => {
  const first = renderHook(() => useBeginnerGuide("animals", true));
  act(() => first.result.current.choose(false));
  first.unmount();
  const next = renderHook(() => useBeginnerGuide("animals", true));
  expect(next.result.current.asking).toBe(false);
  act(() => next.result.current.start());
  expect(next.result.current.active).toBe(true);
  expect(renderHook(() => useBeginnerGuide("landmarks", true)).result.current.asking).toBe(true);
});

test("guide highlights the hint, waits to allow dragging, and restores the tray on skip", () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  const drag = vi.fn();
  const items = ["Panda", "Lion"].map(n => ({ id: n, n, hint: { clue: "Look here" } }));
  function Game() {
    const guide = useBeginnerGuide("animals", true);
    const [hint, setHint] = useState(null);
    return <GuidedTray guide={guide} items={items} Icon={() => null} label="animals"
      onPointerDown={drag} hintId={hint} onHint={id => setHint(id === hint ? null : id)} />;
  }
  render(<Game />);
  fireEvent.click(screen.getByText("Show me how"));
  expect(screen.queryByText("Lion")).toBeNull();
  const pickup = () => fireEvent.pointerDown(screen.getByText("Panda"), { pointerType: "mouse" });
  pickup();
  expect(drag).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Map hint for Panda" }));
  expect(screen.getByText(/Drag Panda/)).toBeVisible();
  pickup();
  expect(drag).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText("Skip guide"));
  expect(screen.getByText("Lion")).toBeVisible();
  expect(screen.getByRole("button", { name: "Map hint for Panda" })).toHaveAttribute("aria-pressed", "false");
});
