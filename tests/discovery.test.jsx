import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { GameDiscovery } from "../src";

test("the two suggestions keep the player's current game open", () => {
  render(<GameDiscovery />);
  const links = screen.getAllByRole("link");
  expect(links.map(a => a.href)).toEqual(["https://ygismap.com/animals/", "https://ygismap.com/landmarks/"]);
  for (const link of links) {
    expect(link.target).toBe("_blank");
    expect(link.rel).toContain("noopener");
  }
});
