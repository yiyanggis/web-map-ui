import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider, MapPage } from "../src";

it("keeps the header and footer around an initially empty map area", () => {
  const page = children => (
    <AuthProvider><MapPage title="World Tour">{children}</MapPage></AuthProvider>
  );
  const { rerender } = render(page(null));
  expect(screen.getByRole("banner")).toHaveTextContent("World Tour");
  expect(screen.getByRole("main")).toBeEmptyDOMElement();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  rerender(page(<div>Map content</div>));
  expect(screen.getByRole("main")).toHaveTextContent("Map content");
});
