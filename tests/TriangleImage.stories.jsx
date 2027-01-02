import photo from "web-map-assets/images/cities/vancouver.webp";
import { TriangleImage } from "../src";

export default {
  title: "Images/TriangleImage",
  component: TriangleImage,
  args: { src: photo, alt: "Vancouver", fade: 50 },
  argTypes: { fade: { control: { type: "range", min: 0, max: 100 } } }
};

export const Default = {};
export const SharpEdge = { args: { fade: 0 } };
