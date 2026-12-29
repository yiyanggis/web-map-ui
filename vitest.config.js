import { defineConfig } from "vitest/config";

export default defineConfig({
  server: { fs: { allow: [".", "../web-map-assets", "../web-map-ui"] } },
  esbuild: { jsx: "automatic" },
  resolve: { dedupe: ["react", "react-dom", "i18next", "react-i18next", "maplibre-gl", "@react-oauth/google", "web-map-assets"] },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.js"] }
});
