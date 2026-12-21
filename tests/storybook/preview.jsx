import { initialize, mswLoader } from "msw-storybook-addon";
import i18n from "../language.js";
import { handlers } from "../handlers.js";
import "../../src/styles/theme.css";
import "../../src/themes/kids.css";
import "../../src/game/game.css";

initialize({ onUnhandledRequest: "error" });

export default {
  globalTypes: {
    theme: { toolbar: { icon: "paintbrush", items: ["neutral", "kids"], dynamicTitle: true } },
    language: { toolbar: { icon: "globe", items: ["en", "zh-CN"], dynamicTitle: true } }
  },
  initialGlobals: { theme: "neutral", language: "en" },
  loaders: [mswLoader, async ({ globals }) => {
    document.documentElement.dataset.theme = globals.theme;
    await i18n.changeLanguage(globals.language);
  }],
  parameters: { msw: { handlers } }
};
