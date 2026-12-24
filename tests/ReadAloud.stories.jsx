import ReadAloud from "../src/components/ReadAloud";
import cheer from "web-map-assets/sounds/cheer-applause.wav";
export default { title: "UI/ReadAloud", component: ReadAloud };
export const BrowserVoice = { args: { text: "Which way do we go?", lang: "en-US" } };
export const Recording = { args: { src: cheer, text: "Hooray!", lang: "en-US" } };
export const MissingRecording = { args: { src: "/missing.mp3", text: "The recording is missing, so the browser reads this.", lang: "en-US" } };
export const CustomLabel = { args: { text: "Tiger", label: "Hear the word", lang: "en-US" } };
