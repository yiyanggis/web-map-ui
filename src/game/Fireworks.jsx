import { useEffect, useRef } from "react";

const COLORS = ["#ff5d5d", "#ffb347", "#ffe66d", "#6fe3a5", "#5cc8ff", "#c792ff", "#ff8ad8"];
const BURSTS = 7;

/* Full-screen canvas that shoots a few firework bursts each time `runKey` changes to a new
   non-zero number. It ignores the mouse and does nothing if the visitor prefers reduced motion. */
export default function Fireworks({ runKey }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!runKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let parts = [], raf, bursts = 0, nextAt = 0;
    const start = performance.now();
    let last = start;

    function burst() {
      const x = w * (0.2 + 0.6 * Math.random());
      const y = h * (0.15 + 0.35 * Math.random());
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const n = 48 + Math.floor(Math.random() * 20);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
        const v = 70 + Math.random() * 190;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, ttl: 1 + Math.random() * 0.7, size: 1.8 + Math.random() * 1.6, color });
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // fade what is already drawn a little, which leaves short trails
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      if (bursts < BURSTS && now - start >= nextAt) {
        burst();
        bursts++;
        nextAt += 260 + Math.random() * 260;
      }
      parts = parts.filter((p) => p.life < p.ttl);
      for (const p of parts) {
        p.vy += 150 * dt;       // gravity
        p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.life += dt;
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (bursts < BURSTS || parts.length) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); };
  }, [runKey]);

  return <canvas ref={ref} className="fireworks" aria-hidden="true" />;
}
