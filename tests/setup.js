import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { handlers } from "./handlers.js";
import i18n from "./language.js";

export const server = setupServer(...handlers);
beforeAll(async () => {
  server.listen({ onUnhandledRequest: "error" });
  // Node fetch needs an absolute URL even when running in jsdom.
  const intercepted = globalThis.fetch;
  vi.stubGlobal("fetch", (url, options) =>
    intercepted(typeof url === "string" ? new URL(url, location.href) : url, options));
  await i18n.changeLanguage("en");
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => { vi.unstubAllGlobals(); server.close(); });

// jsdom 27 lacks the native dialog opening and closing methods.
HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
HTMLDialogElement.prototype.close ??= function () { this.open = false; };
