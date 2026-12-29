import { copyFileSync, mkdirSync } from "node:fs";

// Only serve the mock worker from Storybook, never from the game's public folder.
mkdirSync("tests/.worker", { recursive: true });
copyFileSync("node_modules/msw/lib/mockServiceWorker.js", "tests/.worker/mockServiceWorker.js");

export default {
  framework: "@storybook/react-vite",
  stories: ["../**/*.stories.jsx"],
  staticDirs: ["../.worker"],
  async viteFinal(config) {
    if (config.server) delete config.server.proxy;
    config.esbuild = { ...config.esbuild, jsx: "automatic" };
    config.resolve = {
      ...config.resolve,
      dedupe: ["react", "react-dom", "i18next", "react-i18next", "web-map-assets", "maplibre-gl", "@react-oauth/google"]
    };
    return config;
  }
};
