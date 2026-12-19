import { initialize, mswLoader } from "msw-storybook-addon";
import i18n from "../language.js";
import { handlers } from "../handlers.js";
import "../../src/styles/theme.css";
import "../../src/game/game.css";

initialize({ onUnhandledRequest: "error" });

export default {
  globalTypes: {
    language: { toolbar: { icon: "globe", items: ["en", "zh-CN"], dynamicTitle: true } }
  },
  initialGlobals: { language: "en" },
  loaders: [mswLoader, async ({ globals }) => {
    await i18n.changeLanguage(globals.language);
  }],
  parameters: { msw: { handlers } }
};
