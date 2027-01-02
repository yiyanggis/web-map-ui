import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { Splash } from "../src";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });
const wait = ms => act(() => vi.advanceTimersByTime(ms));

it("shows each poem line in order with the description, and waits for the reader", () => {
  render(<Splash poem={["One", "", "Two"]} description="About this map" />);
  const lines = [...document.querySelectorAll(".splash-poem p")];
  expect(lines.map(line => line.textContent)).toEqual(["One", "", "Two"]);
  expect(lines.map(line => line.style.getPropertyValue("--line"))).toEqual(["0", "1", "2"]);
  expect(screen.getByText("About this map")).toBeInTheDocument();
  wait(60000);
  expect(screen.getByRole("dialog")).not.toHaveAttribute("data-leaving");
});

it("shows the corner image only when one is given", () => {
  const { rerender } = render(<Splash poem={["One"]} />);
  expect(document.querySelector("img")).toBeNull();
  rerender(<Splash poem={["One"]} image="/photo.webp" />);
  expect(document.querySelector("img.triangle-image")).toHaveAttribute("src", "/photo.webp");
});

it.each([
  ["the button", () => fireEvent.click(screen.getByRole("button", { name: "Enter the map" }))],
  ["Escape", () => {
    const dialog = screen.getByRole("dialog");
    fireEvent(dialog, createEvent("cancel", dialog, { cancelable: true }));
  }]
])("reveals the page with %s and reports once", (_, leave) => {
  const onDone = vi.fn();
  render(<Splash poem={["One"]} onDone={onDone} />);
  leave();
  expect(onDone).not.toHaveBeenCalled();
  wait(400);
  expect(screen.queryByRole("dialog")).toBeNull();
  wait(5000);
  expect(onDone).toHaveBeenCalledTimes(1);
});
