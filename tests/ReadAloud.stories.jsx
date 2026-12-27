import ReadAloud from "../src/components/ReadAloud";
import cheer from "web-map-assets/sounds/cheer-applause.wav";
export default { title: "UI/ReadAloud", component: ReadAloud };
export const Recording = { args: { src: cheer } };
export const CustomLabel = { args: { src: cheer, label: "Hear the word" } };
export const MissingRecording = { args: { src: "/missing.mp3" } };   // press it to see "Voice unavailable"
export const NoRecording = {};
export const CompactNoRecording = { args: { compact: true, about: "Lion" } };
