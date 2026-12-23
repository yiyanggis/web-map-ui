import { expect, test, vi } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import DuckMascot from "../src/components/DuckMascot.jsx";
import LanguagePicker from "../src/components/LanguagePicker.jsx";
import i18n, { layerLabel } from "../src/i18n.js";

test("language selection, layer labels and silent duck reactions", async () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", {speak, cancel:vi.fn(), getVoices:()=>[]});
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(text){this.text=text;} });
  const view = cue => <><LanguagePicker/><DuckMascot preview cue={cue}/></>;
  try {
    const {rerender, unmount} = render(view(null));
    fireEvent.click(screen.getByLabelText(/Language/));
    expect(screen.getByRole("group").querySelectorAll("img")).toHaveLength(4);
    fireEvent.click(screen.getByText("Español"));
    expect(document.cookie).toContain("map-games-language=es");
    expect(layerLabel("Layers")).toContain("Capas");
    fireEvent.click(screen.getByLabelText("Pato guía"));
    expect(speak).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Hablar durante el juego")).toBeNull();
    expect(screen.queryByText(/Escuchar/)).toBeNull();
    fireEvent.click(screen.getByLabelText(/Idioma/));
    fireEvent.click(screen.getByText("日本語"));
    rerender(view({phrase:"Good job!",name:"cheer",key:1}));
    expect(screen.getByText("やったね！")).toBeInTheDocument();
    expect(screen.getByLabelText("アヒルのガイド").querySelector("svg")).toHaveClass("yg-cheer");
    expect(speak).not.toHaveBeenCalled();
    unmount();
  } finally {
    document.cookie="map-games-language=; Max-Age=0; Path=/";
    await i18n.changeLanguage("en");
    vi.unstubAllGlobals();
  }
});

test("Safari moving focus to a focusable page root keeps the language menu open", async () => {
  try {
    render(<><div tabIndex={-1} data-testid="root"><LanguagePicker/></div><button>Elsewhere</button></>);
    fireEvent.click(screen.getByLabelText(/Language/));
    // Tapping an option in Safari focuses the nearest focusable ancestor, then clicks.
    act(() => screen.getByTestId("root").focus());
    fireEvent.click(screen.getByText("Español"));
    expect(i18n.language).toBe("es");
    expect(screen.queryByRole("group")).toBeNull();
    fireEvent.click(screen.getByLabelText(/Idioma/));
    act(() => screen.getByText("Elsewhere").focus());
    expect(screen.queryByRole("group")).toBeNull();
  } finally {
    document.cookie="map-games-language=; Max-Age=0; Path=/";
    await i18n.changeLanguage("en");
  }
});
