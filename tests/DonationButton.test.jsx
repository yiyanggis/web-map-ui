import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DonationButton, Footer } from "../src";

test("missing or invalid identifiers cannot start checkout", () => {
  const {rerender} = render(<DonationButton hostedButtonId="" />);
  expect(screen.getByText("Donate with PayPal")).toBeDisabled();
  rerender(<DonationButton hostedButtonId="bad&redirect=example" />);
  expect(screen.queryByRole("link")).toBeNull();
});

test("the configured link opens PayPal with the public button ID only", () => {
  render(<DonationButton hostedButtonId=" EXAMPLE123456 " />);
  const link = screen.getByRole("link", { name: "Donate with PayPal" });
  expect(link.href).toBe("https://www.paypal.com/donate/?hosted_button_id=EXAMPLE123456");
  expect(link.rel).toContain("noreferrer");
});

test("footer includes a single support option", () => {
  render(<Footer />);
  expect(screen.getAllByText("Donate with PayPal")).toHaveLength(1);
});

test("finish dialog offers donations only when the game opts in", async () => {
  const { default: FinishDialog } = await import("../src/game/FinishDialog.jsx");
  const props = { open:true, title:"Finished", time:"0:35", misses:0 };
  const {rerender} = render(<FinishDialog {...props} />);
  expect(screen.queryByText("Donate with PayPal")).toBeNull();
  rerender(<FinishDialog {...props} showDonation />);
  expect(screen.getByRole("button", {name:"Play again"})).toBeVisible();
  expect(screen.getByRole("link", {name:"Donate with PayPal"})).toHaveAttribute("target", "_blank");
});
