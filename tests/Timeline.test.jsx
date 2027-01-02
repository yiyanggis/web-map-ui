import { useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Timeline } from "../src";

const marks = [{ position: 0, end: 2 }, { position: 3, end: 4 }];
function Page() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  return <Timeline length={4} marks={marks} format={p => "at " + p.toFixed(1)} {...{ position, setPosition, playing, setPlaying }} />;
}
const button = name => screen.getByRole("button", { name });
const slider = () => screen.getByRole("slider");

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it("steps between events and describes the position", () => {
  render(<Page />);
  expect(button("Previous event")).toBeDisabled();
  fireEvent.click(button("Next event"));
  expect(slider()).toHaveAttribute("aria-valuetext", "at 3.0");
  expect(button("Next event")).toBeDisabled();
  fireEvent.change(slider(), { target: { value: "3.5" } });
  fireEvent.click(button("Previous event"));
  expect(slider()).toHaveAttribute("aria-valuetext", "at 3.0");
});

it("plays one per second, stops at the end, and can be replayed", () => {
  render(<Page />);
  fireEvent.click(button("Play"));
  act(() => vi.advanceTimersByTime(2000));
  expect(Number(slider().value)).toBeCloseTo(2, 0);
  act(() => vi.advanceTimersByTime(3000));
  expect(Number(slider().value)).toBe(4);
  fireEvent.click(button("Replay"));
  expect(Number(slider().value)).toBe(0);
  expect(button("Pause")).toBeInTheDocument();
});
