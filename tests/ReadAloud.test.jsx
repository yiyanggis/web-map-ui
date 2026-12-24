import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ReadAloud } from "../src";
import i18n from "../src/i18n.js";

let play, pause, speech;
beforeEach(() => {
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  speech = { speak: vi.fn(), cancel: vi.fn() };
  vi.stubGlobal("speechSynthesis", speech);
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(text) { this.text = text; } });
});
afterEach(async () => {
  vi.restoreAllMocks();
  // Only these two: the shared setup also stubs fetch.
  delete window.speechSynthesis;
  delete window.SpeechSynthesisUtterance;
  await i18n.changeLanguage("en");
});
const press = name => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });

test("plays the recording and leaves the browser voice silent", async () => {
  render(<ReadAloud src="/hello.mp3" text="Hello" />);
  await press("Read to me");
  expect(play.mock.contexts[0].src).toContain("/hello.mp3");
  expect(speech.speak).not.toHaveBeenCalled();
});

test("the browser reads the text when the recording cannot play", async () => {
  play.mockRejectedValue(new Error("missing"));
  render(<ReadAloud src="/missing.mp3" text="Hello" lang="en-US" />);
  await press("Read to me");
  expect(speech.speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: "Hello", lang: "en-US", rate: 0.85 }));
});

test("a failed recording stays quiet once another line has started", async () => {
  let fail;
  play.mockReturnValueOnce(new Promise((_, reject) => { fail = reject; }));
  render(<><ReadAloud src="/a.mp3" text="First" label="One" /><ReadAloud src="/b.mp3" text="Second" label="Two" /></>);
  await press("One");
  await press("Two");
  await act(async () => fail(new Error("too late")));
  expect(speech.speak).not.toHaveBeenCalled();
});

test("reads in the chosen language, with a translated label", async () => {
  await i18n.changeLanguage("es");
  render(<ReadAloud text="Hola" />);
  await press("Léemelo");
  expect(speech.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Hola", lang: "es" }));
});

test("stops when it leaves the page or its line changes, but not when another button leaves", async () => {
  const { rerender } = render(<><ReadAloud key="a" text="A" label="A" /><ReadAloud key="b" text="B" label="B" /></>);
  await press("A");
  pause.mockClear(); speech.cancel.mockClear();
  rerender(<ReadAloud key="a" text="A" label="A" />);
  expect(speech.cancel).not.toHaveBeenCalled();
  rerender(<ReadAloud key="a" text="Changed" label="A" />);
  expect(speech.cancel).toHaveBeenCalledTimes(1);
  await press("A");
  speech.cancel.mockClear();
  rerender(<></>);
  expect(speech.cancel).toHaveBeenCalledTimes(1);
});

test("a compact button names what it reads", () => {
  render(<ReadAloud compact about="Lion" text="I roam the grasslands." />);
  expect(screen.getByRole("button", { name: "Read to me: Lion" })).not.toHaveTextContent("Read to me");
});

test("shows nothing when there is no way to read", () => {
  vi.stubGlobal("speechSynthesis", undefined);
  render(<ReadAloud text="Hello" />);
  expect(screen.queryByRole("button")).toBeNull();
});
