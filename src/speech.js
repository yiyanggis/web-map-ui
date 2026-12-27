// One recording at a time, whichever button or mascot asks for it.
let player, owner = null, turn = 0;

/** Stop reading. With `who`, only if they started it. */
export function stopReading(who) {
  if (who && owner !== who) return;
  turn++;
  owner = null;
  player?.pause();
}

/** Play `src`. `onFail` is called when it cannot play, unless something else has started or stopped the reading by then. */
export function readLine(who, { src, clipRate = 1, onFail }) {
  stopReading();
  owner = who;
  const mine = turn;
  player ??= new Audio();
  player.src = src;
  player.playbackRate = clipRate;   // must follow src, which resets it; the pitch stays the same
  player.play().catch(() => { if (mine === turn) onFail?.(); });
}
