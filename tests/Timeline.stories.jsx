import { useState } from "react";
import { Timeline } from "../src";

export default { title: "Layout/Timeline", component: Timeline };

const marks = [{ position: 0, end: 5, color: "#1f7a4d" }, { position: 6, end: 7, color: "#d1491f" }, { position: 8, end: 12, color: "#1761b6" }];
export function Uneven() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  return <Timeline length={12} marks={marks} format={p => "Position " + p.toFixed(1)} {...{ position, setPosition, playing, setPlaying }} />;
}
