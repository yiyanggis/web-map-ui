// One recording or spoken line at a time, whichever button or mascot asks for it.
let player, owner = null, turn = 0;

function sayWithBrowser(text, lang, rate) {
  if (!text || !window.speechSynthesis) return;
  const line = new window.SpeechSynthesisUtterance(text);
  line.lang = lang;
  line.rate = rate;
  window.speechSynthesis.speak(line);
}

/** Stop reading. With `who`, only if they started it. */
export function stopReading(who) {
  if (who && owner !== who) return;
  turn++;
  owner = null;
  player?.pause();
  window.speechSynthesis?.cancel();
}

/** Play `src`. The browser's own voice reads `text` when there is no recording or it cannot play. */
export function readLine(who, { src, clipRate = 1, text, lang, rate }) {
  stopReading();
  owner = who;
  const mine = turn;
  if (!src) return sayWithBrowser(text, lang, rate);
  player ??= new Audio();
  player.src = src;
  player.playbackRate = clipRate;   // must follow src, which resets it; the pitch stays the same
  player.play().catch(() => { if (mine === turn) sayWithBrowser(text, lang, rate); });
}
