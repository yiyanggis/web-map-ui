import { useState } from "react";
import { BaseDialog, MessageDialog, FeedbackDialog, MaintenanceDialog, AuthProvider } from "../src";
import Account from "../src/components/Account";
import FinishDialog from "../src/game/FinishDialog";
import GameAbout from "../src/game/GameAbout";
import { http, HttpResponse } from "msw";

export default { title: "Dialogs/Examples" };

function Launcher({ children }) {
  const [open, setOpen] = useState(false);
  return <><button onClick={() => setOpen(true)}>Open</button>
    {children({ open, onClose: () => setOpen(false) })}</>;
}

export const Template = {
  args: { size: "medium", title: "Map Games" },
  argTypes: { size: { control: "select", options: ["small", "medium", "large", "fullscreen"] } },
  render: args => <Launcher>{props => <BaseDialog {...props} {...args}>Example content</BaseDialog>}</Launcher>
};
export const ComingSoon = { render: () => <Launcher>{props =>
  <MessageDialog {...props} title="Fish" message="Coming soon!" />}</Launcher> };
export const Maintenance = { render: () => <MaintenanceDialog name="Treasure Hunt Map" /> };
export const Feedback = { render: () => <FeedbackDialog /> };
export const FeedbackError = { ...Feedback, parameters: { msw: { handlers: [
  http.post("/api/feedback", () => new HttpResponse(null, { status: 503 }))
] } } };
export const Login = { render: () => <AuthProvider><Account /></AuthProvider> };
export const Results = { render: () => <Launcher>{props =>
  <FinishDialog {...props} title="Well done!" time="1:05.4" misses={2} message="Round complete" onPlayAgain={props.onClose} />
}</Launcher> };
const text = (en, cn) => ({ en, "zh-CN": cn });
export const About = { render: () => <GameAbout game={{
  name: text("Map Games", "地图游戏"), description: text("Explore the world.", "探索世界。"),
  versions: [{ version: "1.0.0", changes: text(["First release"], ["首次发布"]) }]
}} /> };
