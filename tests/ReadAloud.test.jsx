import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ReadAloud } from "../src";
import i18n from "../src/i18n.js";

let play, pause, speak;
beforeEach(() => {
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  speak = vi.fn();
  vi.stubGlobal("speechSynthesis", { speak, cancel: vi.fn() });
});
afterEach(async () => {
  expect(speak).not.toHaveBeenCalled();   // the browser's own voice is never used
  vi.restoreAllMocks();
  // Only this one: the shared setup also stubs fetch.
  delete window.speechSynthesis;
  await i18n.changeLanguage("en");
});
const press = name => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });

test("plays the recording", async () => {
  render(<ReadAloud src="/hello.mp3" />);
  await press("Read to me");
  expect(play.mock.contexts[0].src).toContain("/hello.mp3");
  expect(screen.getByRole("button", { name: "Read to me" })).toBeEnabled();
});

test("says the voice is unavailable when the recording cannot play, and tries again when pressed", async () => {
  play.mockRejectedValueOnce(new Error("missing"));
  render(<ReadAloud src="/missing.mp3" />);
  await press("Read to me");
  await press("Voice unavailable");
  expect(play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Read to me" })).toBeInTheDocument();
});

test("a new recording gets a fresh start after a failed one", async () => {
  play.mockRejectedValueOnce(new Error("missing"));
  const { rerender } = render(<ReadAloud src="/missing.mp3" />);
  await press("Read to me");
  rerender(<ReadAloud src="/hello.mp3" />);
  expect(screen.getByRole("button", { name: "Read to me" })).toBeInTheDocument();
});

test("a recording stopped by another one is not shown as unavailable", async () => {
  let fail;
  play.mockReturnValueOnce(new Promise((_, reject) => { fail = reject; }));
  render(<><ReadAloud src="/a.mp3" label="One" /><ReadAloud src="/b.mp3" label="Two" /></>);
  await press("One");
  await press("Two");
  await act(async () => fail(new Error("too late")));
  expect(screen.getByRole("button", { name: "One" })).toBeInTheDocument();
});

test("without a recording it cannot be pressed, and says why in the chosen language", async () => {
  await i18n.changeLanguage("es");
  render(<ReadAloud text="Hola" />);
  expect(screen.getByRole("button", { name: "Voz no disponible" })).toBeDisabled();
});

test("stops when it leaves the page or its recording changes, but not when another button leaves", async () => {
  const { rerender } = render(<><ReadAloud key="a" src="/a.mp3" label="A" /><ReadAloud key="b" src="/b.mp3" label="B" /></>);
  await press("A");
  pause.mockClear();
  rerender(<ReadAloud key="a" src="/a.mp3" label="A" />);
  expect(pause).not.toHaveBeenCalled();
  rerender(<ReadAloud key="a" src="/changed.mp3" label="A" />);
  expect(pause).toHaveBeenCalledTimes(1);
  await press("A");
  pause.mockClear();
  rerender(<></>);
  expect(pause).toHaveBeenCalledTimes(1);
});

test("a compact button names what it reads, or that it cannot", () => {
  const { rerender } = render(<ReadAloud compact about="Lion" src="/lion.mp3" />);
  expect(screen.getByRole("button", { name: "Read to me: Lion" })).not.toHaveTextContent("Read to me");
  rerender(<ReadAloud compact about="Lion" />);
  expect(screen.getByRole("button", { name: "Voice unavailable: Lion" })).toHaveAttribute("title", "Voice unavailable");
});
