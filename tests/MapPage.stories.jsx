import { AuthProvider, MapPage } from "../src";

export default {
  title: "Layout/MapPage",
  component: MapPage,
  decorators: [Story => <AuthProvider><Story /></AuthProvider>],
  parameters: { layout: "fullscreen" },
  args: { title: "World Tour" }
};

export const Empty = {};
