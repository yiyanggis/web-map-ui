// 83450 ms -> "1:23.4"
export function formatTime(ms) {
  const t = Math.floor(ms / 100);
  const m = Math.floor(t / 600);
  const s = (t % 600) / 10;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
}
