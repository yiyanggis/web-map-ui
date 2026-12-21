import { DuckMascot } from "../src";
export default { title: "Guides/Duck mascot", component: DuckMascot,
  args: { preview: true },
  argTypes: { motion: { control: "select", options: ["default","leave","cheer","wrong"] } }
};
export const Playground = {};
export const CustomMessage = { args: { preview: false, message: "Find a river on the map." } };
