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
