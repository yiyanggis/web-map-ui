import Timer from "../src/game/Timer";
export default { title: "Game/Timer", component: Timer };
export const Initial = { args: { ms: 0 } };
export const Running = { args: { ms: 65400 } };
