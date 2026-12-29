import { spaceBadges } from "../src/game/maplibre/captureMap";
import { afterEach, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import FinishDialog from "../src/game/FinishDialog";
import { invitationUrl } from "../src/game/Invitation";

const invitation = {
  game:"animals", title:"Animal Map", level:{ id:"north-america", name:"North America" }, challenge:true
};

function finish(captureFinishedMap, options = invitation) {
  return render(<FinishDialog open title="Finished" onClose={vi.fn()} time="0:22.3" misses={2}
    message="Saved for a private nickname" invitation={{ ...options, mapRef:{ current:{ captureFinishedMap } } }} />);
}
const click = name => fireEvent.click(screen.getByRole("button", { name }));
const oldNavigator = navigator;
afterEach(() => {
  vi.restoreAllMocks();
  vi.stubGlobal("navigator", oldNavigator);
});

test("links include only the game, level and optional challenge mode", () => {
  expect(invitationUrl(invitation)).toBe("https://ygismap.com/animals/?level=north-america&mode=challenge");
  expect(invitationUrl({game:"landmarks",level:{id:"pairs"}})).toBe("https://ygismap.com/landmarks/?level=pairs");
});

test.each([
  [invitation, "Can you beat my time in this animal knowledge game"],
  [{...invitation, game:"landmarks", title:"Famous Landmarks"}, "Can you beat my time in this landmark knowledge game"]
])("shares a private PNG and a short invitation for %s", async (options, prompt) => {
  const share = vi.fn().mockResolvedValue();
  vi.stubGlobal("navigator", { canShare:()=>true, share });
  const ctx = {createLinearGradient:()=>({addColorStop() {}}),fillRect(){},fillText:vi.fn(),save(){},restore(){},
    beginPath(){},roundRect(){},clip(){},drawImage:vi.fn()};
  vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(ctx);
  vi.spyOn(HTMLCanvasElement.prototype,"toBlob").mockImplementation(done => done(new Blob(["test"])));
  const create = vi.spyOn(URL,"createObjectURL").mockReturnValue("blob:test");
  const revoke = vi.spyOn(URL,"revokeObjectURL").mockImplementation(()=>{});
  const map = document.createElement("canvas");
  const capture = vi.fn().mockResolvedValue({canvas:map, attribution:"Map credit"});
  finish(capture, options);
  expect(capture).not.toHaveBeenCalled();
  click("Share");
  const download = await screen.findByRole("link", {name:"Save image"});
  expect(download).toHaveAttribute("href","blob:test");
  expect(create).toHaveBeenCalledOnce();
  expect(ctx.drawImage).toHaveBeenCalledWith(map,40,170);
  expect(share).not.toHaveBeenCalled();
  click("Share invitation");
  const [data] = share.mock.calls[0];
  expect(data.files[0].type).toBe("image/png");
  expect(data.title).toBe(prompt);
  expect(ctx.fillText.mock.calls.map(([line]) => line)).toContain(prompt);
  expect(data.text.split("\n")[0]).toBe(data.title);
  expect(data.text).not.toContain("North America");
  expect(data.text).toBe(data.title + "\n" + invitationUrl(options));
  expect(ctx.fillText.mock.calls.map(([line]) => line).join(" ")).not.toMatch(/0:22\.3|misses/i);
  expect(data.text).toContain(invitationUrl(options));
  expect(data.text).not.toContain("nickname");
  fireEvent(screen.getByRole("dialog",{name:"Invite a friend"}),new Event("cancel",{cancelable:true}));
  expect(revoke).toHaveBeenCalledWith("blob:test");
  expect(screen.getByRole("dialog",{name:"Finished"})).toBeVisible();
});

test("image errors keep link copying and retry available", async () => {
  const writeText = vi.fn().mockResolvedValue();
  vi.stubGlobal("navigator",{clipboard:{writeText}});
  const capture = vi.fn().mockRejectedValue(new Error("Unavailable"));
  finish(capture);
  click("Share");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not capture");
  click("Copy link");
  await screen.findByText("Link copied");
  expect(writeText).toHaveBeenCalledWith(invitationUrl(invitation));
  click("Try again");
  await waitFor(()=>expect(capture).toHaveBeenCalledTimes(2));
});

test("closing the preview cancels pending capture", () => {
  const capture = vi.fn(()=>new Promise(()=>{}));
  finish(capture);
  click("Share");
  fireEvent(screen.getByRole("dialog",{name:"Invite a friend"}),new Event("cancel",{cancelable:true}));
  expect(capture.mock.calls[0][0].aborted).toBe(true);
});

test("nearby cities remain distinct without moving distant badges", () => {
  const [a,b,c] = spaceBadges([{x:700,y:301},{x:729,y:284},{x:210,y:340}],1200,650,70);
  expect(Math.hypot(a.x-b.x, a.y-b.y)).toBeGreaterThanOrEqual(70);
  expect(c).toEqual({x:210,y:340});
});
