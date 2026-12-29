// One recording at a time, whichever button or mascot asks for it.
let player, owner = null, turn = 0;
const listeners = new Set();
const tell = reading => listeners.forEach(listener => listener(reading));

/** Call `listener(true)` when a reading starts and `listener(false)` when it ends, e.g. to turn music down.
    Returns a function that stops listening. */
export function onReading(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Stop reading. With `who`, only if they started it. */
export function stopReading(who) {
  if (who && owner !== who) return;
  turn++;
  owner = null;
  player?.pause();
  tell(false);
}

/** Play `src`. `onFail` is called when it cannot play, unless something else has started or stopped the reading by then. */
export function readLine(who, { src, clipRate = 1, onFail }) {
  stopReading();
  owner = who;
  const mine = turn;
  player ??= new Audio();
  player.src = src;
  player.playbackRate = clipRate;   // must follow src, which resets it; the pitch stays the same
  player.onended = () => tell(false);
  tell(true);
  player.play().catch(() => {
    if (mine !== turn) return;
    tell(false);
    onFail?.();
  });
}
