import photo from "web-map-assets/images/cities/vancouver.webp";
import { Splash } from "../src";

export default {
  title: "Layout/Splash",
  component: Splash,
  parameters: { layout: "fullscreen" },
  args: {
    poem: ["First line of the poem", "Second line of the poem", "", "Third line of the poem", "Fourth line of the poem"],
    description: "A short description of the map."
  }
};

export const Default = {};
export const WithImage = { args: { image: photo } };
export const LongPoem = { args: { poem: Array.from({ length: 24 }, (_, i) => "Poem line " + (i + 1)) } };
