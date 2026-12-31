import { expect, test, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DuckMascot } from "../src";

test("preview actions and keyboard dismissal", async () => {
  const user = userEvent.setup();
  render(<DuckMascot preview />);
  const duck = screen.getByRole("button", { name: "Duck guide" });
  await user.click(duck);
  for (const [label, state] of [["Cheer","cheer"],["Sigh","wrong"],["Swim away","leave"],["Sit","default"]]) {
    await user.click(screen.getByRole("button", { name: label }));
    expect(duck.querySelector("svg")).toHaveClass("yg-" + state);
  }
  await user.keyboard("{Escape}");
  expect(duck).toHaveFocus();
  expect(duck).toHaveAttribute("aria-expanded", "false");
});

test("snap to a corner without toggling, then lock on a narrow screen", () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  try {
    render(<DuckMascot message="Hello" />);
    const duck = screen.getByRole("button", { name: "Duck guide" });
    expect(duck.parentElement.dataset.corner).toBe("bottom-right");
    duck.setPointerCapture = vi.fn();
    const drag = () => {
      fireEvent.pointerDown(duck, { isPrimary: true, pointerId: 8, button: 0, clientX: 40, clientY: 650 });
      fireEvent.pointerMove(duck, { isPrimary: true, pointerId: 8, clientX: 900, clientY: 42 });
      fireEvent.pointerUp(duck, { isPrimary: true, pointerId: 8, clientX: 900, clientY: 42 });
    };
    drag();
    fireEvent.click(duck, { detail: 1 });
    expect(duck.parentElement.dataset.corner).toBe("top-right");
    expect(screen.queryByText("Hello")).toBeNull();
    media.matches = true;
    act(() => media.dispatchEvent(new Event("change")));
    drag();
    expect(duck.parentElement.dataset.corner).toBe("bottom-right");
    expect(duck.setPointerCapture).toHaveBeenCalledTimes(1);
    fireEvent.click(duck);
    expect(screen.getByText("Hello")).toBeVisible();
    expect(screen.queryByText("Cheer")).toBeNull();
  } finally { vi.unstubAllGlobals(); }
});

test("the duck speaks its recorded lines, unless muted", () => {
  vi.useFakeTimers();
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const voice = phrase => phrase === "Good job!" ? { src: "/good-job.mp3", rate: 0.75 } : undefined;
  const cue = key => ({ name: "cheer", phrase: "Good job!", key });
  try {
    const { rerender } = render(<DuckMascot voice={voice} cue={cue(1)} />);
    act(() => vi.advanceTimersByTime(500));
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.contexts[0].src).toContain("/good-job.mp3");
    expect(play.mock.contexts[0].playbackRate).toBe(0.75);
    pause.mockClear();
    rerender(<DuckMascot voice={voice} cue={cue(1)} muted />);
    expect(pause).toHaveBeenCalled();
    rerender(<DuckMascot voice={voice} cue={cue(2)} muted />);
    rerender(<DuckMascot cue={cue(3)} />);
    act(() => vi.advanceTimersByTime(500));
    expect(play).toHaveBeenCalledTimes(1);
  } finally { vi.useRealTimers(); vi.restoreAllMocks(); }
});

test("inline duck opens a controlled fact and offers exploration", async () => {
  const user = userEvent.setup();
  const onOpen = vi.fn(), onExplore = vi.fn(), onDismiss = vi.fn();
  const { rerender } = render(<DuckMascot inline onOpen={onOpen} />);
  const duck = screen.getByRole("button", { name: "Duck guide" });
  await user.click(duck);
  expect(onOpen).toHaveBeenCalledOnce();
  rerender(<DuckMascot inline onOpen={onOpen} announcement={{
    content: "London fact", label: "Learn more", onExplore, onDismiss
  }} />);
  expect(screen.getByText("London fact")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Learn more" }));
  expect(onExplore).toHaveBeenCalledOnce();
  await user.keyboard("{Escape}");
  expect(onDismiss).toHaveBeenCalledOnce();
});
