import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "./setup.js";
import { readPosition, takenText } from "../src/photos/details.js";

vi.mock("../src/photos/PlacePicker.jsx", () => ({
  default: ({ onPick }) => <button type="button" onClick={() => onPick({ lat: 45.5, lng: -122.6 })}>map</button>
}));
vi.mock("../src/photos/shrink.js", async load => ({ ...await load(), shrinkPhoto: vi.fn(async file => {
  if (file.type !== "image/png") throw new Error();
  return new Blob(["small"], { type: "image/jpeg" });
}) }));
const { default: PhotoUpload } = await import("../src/photos/PhotoUpload.jsx");

beforeEach(() => { URL.createObjectURL = () => "blob:photo"; URL.revokeObjectURL = () => {}; });
afterEach(() => { delete URL.createObjectURL; delete URL.revokeObjectURL; });
const choose = (name, type) => fireEvent.change(screen.getByLabelText("Photo"), { target: { files: [new File(["x"], name, { type })] } });
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

it("sends a photo only with a place and a date", async () => {
  let sent;
  server.use(http.post("/api/photos", async ({ request }) => { sent = await request.json(); return HttpResponse.json({ ok: true }, { status: 201 }); }));
  render(<PhotoUpload map="test-map" />);
  fireEvent.click(screen.getByRole("button", { name: "Share a photo" }));
  const send = screen.getByRole("button", { name: "Send" });
  choose("notes.txt", "text/plain");
  expect(await screen.findByRole("alert")).toHaveTextContent("could not be opened");
  choose("a.png", "image/png");
  await screen.findByAltText("The photo you chose");
  expect(send).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "map" }));
  expect(screen.getByLabelText("Latitude, longitude")).toHaveValue("45.50000, -122.60000");
  expect(send).toBeDisabled();
  type("Date", "2024-05-01");
  type("Time of day (optional)", "10:30");
  type("Caption (optional)", " Hello ");
  expect(send).toBeEnabled();
  fireEvent.submit(document.querySelector("form"));
  expect(await screen.findByText("Your photo will be on the map once it has been checked.")).toBeInTheDocument();
  expect(sent).toEqual({ map: "test-map", lat: 45.5, lng: -122.6, takenAt: "2024-05-01T10:30", place: "", caption: "Hello", image: btoa("small") });
});

it("keeps the form when sending fails", async () => {
  server.use(http.post("/api/photos", () => new HttpResponse(null, { status: 500 })));
  render(<PhotoUpload map="test-map" />);
  fireEvent.click(screen.getByRole("button", { name: "Share a photo" }));
  choose("a.png", "image/png");
  await screen.findByAltText("The photo you chose");
  type("Latitude, longitude", "1, 2");
  type("Date", "2024-05-01");
  fireEvent.submit(document.querySelector("form"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not send the photo");
  expect(screen.getByLabelText("Date")).toHaveValue("2024-05-01");
});

it("reads positions and dates", () => {
  expect(readPosition("45.52, -122.68")).toEqual({ lat: 45.52, lng: -122.68 });
  expect(readPosition("0 0")).toEqual({ lat: 0, lng: 0 });
  for (const wrong of ["", "45", "91, 0", "0, 181", "a, b", "1,2,3"]) expect(readPosition(wrong)).toBeNull();
  expect(takenText({ takenAt: "2024-05-01" }, "en-US")).toBe("May 1, 2024");
  expect(takenText({ takenAt: "2024-05-01T14:30" }, "en-US")).toMatch(/May 1, 2024.*2:30/);
});
