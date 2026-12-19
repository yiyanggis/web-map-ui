import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { FeedbackDialog } from "../src";
import { server } from "./setup";
import Timer from "../src/game/Timer";

test("formats a running timer", () => {
  render(<Timer ms={65400} />);
  expect(screen.getByRole("timer")).toHaveTextContent("1:05.4");
});

test("feedback keeps a failed draft and sends it on retry", async () => {
  const user = userEvent.setup();
  server.use(http.post("/api/feedback", () => new HttpResponse(null, { status: 503 }), { once: true }));
  render(<FeedbackDialog />);
  const trigger = screen.getByRole("button", { name: "Send feedback" });
  await user.click(trigger);
  const send = screen.getByRole("button", { name: "Send" });
  expect(send).toBeDisabled();
  const message = screen.getByRole("textbox");
  await user.type(message, "More levels");
  await user.click(send);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not send");
  expect(message).toHaveValue("More levels");
  await user.click(send);
  expect(await screen.findByText("Thank you!")).toBeVisible();
  await user.click(screen.getAllByRole("button", { name: "Close" })[0]);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(trigger).toHaveFocus();
});
