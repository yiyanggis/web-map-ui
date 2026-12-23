import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import FollowUs from "../src/components/FollowUs.jsx";

test("profile icons point directly to configured accounts and leave blanks inactive", () => {
  render(<FollowUs profiles={{ X:"https://x.com/example", Facebook:"" }} />);
  const link = screen.getByRole("link");
  expect(link.href).toBe("https://x.com/example");
  expect(link.rel).toContain("noreferrer");
  expect(screen.getByRole("img").getAttribute("aria-label")).toContain("Facebook");
});
