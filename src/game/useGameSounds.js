import { useEffect, useRef, useState } from "react";
import cheerUrl from "web-map-assets/sounds/hooray.wav";

function tone(ctx, output, start, hz, endHz, duration, volume) {
  const osc = ctx.createOscillator();
  const envelope = ctx.createGain();
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(endHz, start + duration);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + 0.01);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(envelope).connect(output);
  osc.start(start);
  osc.stop(start + duration);
}

export function useGameSounds() {
  const [enabled, setEnabled] = useState(true);
  const audio = useRef(null);
  const output = useRef(null);

  useEffect(() => () => {
    audio.current?.ctx.close();
    audio.current = null;
  }, []);

  // Unlock audio on the first drag, including on touch screens.
  function prepare() {
    if (!enabled || !window.AudioContext) return;
    if (!audio.current) {
      let ctx;
      try { ctx = new AudioContext(); } catch { return; }
      const cheer = fetch(cheerUrl)
        .then(response => response.arrayBuffer())
        .then(bytes => ctx.decodeAudioData(bytes))
        .catch(() => null);
      audio.current = { ctx, cheer };
    }
    const { ctx } = audio.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function stop() {
    output.current?.disconnect();
    output.current = null;
  }

  function play(effect) {
    if (!enabled || !audio.current) return;
    stop();
    const { ctx, cheer } = audio.current;
    const bus = ctx.createGain();
    output.current = bus;
    bus.connect(ctx.destination);
    const now = ctx.currentTime;
    if (effect === "miss") {
      tone(ctx, bus, now, 370, 310, 0.19, 0.15);
      tone(ctx, bus, now + 0.13, 294, 210, 0.32, 0.14);
      return;
    }

    // Two bells with a quiet upper partial.
    [784, 1175].forEach((hz, i) => {
      const start = now + i * 0.14;
      tone(ctx, bus, start, hz, hz, 0.6, 0.13);
      tone(ctx, bus, start, hz * 2.01, hz * 2.01, 0.24, 0.035);
    });
    if (effect !== "finish") return;
    cheer.then(buffer => {
      if (output.current !== bus) return;
      const start = Math.max(ctx.currentTime, now + 0.32);
      if (!buffer) {
        [523, 659, 784, 1047].forEach((hz, i) =>
          tone(ctx, bus, start + i * 0.1, hz, hz, 0.65, 0.14));
        return;
      }
      // Stagger the voices slightly to sound like a group cheering.
      [1.23, 1.08, 1.36, 1.16].forEach((rate, i) => {
        const voice = ctx.createBufferSource();
        voice.buffer = buffer;
        voice.playbackRate.value = rate;
        const gain = ctx.createGain();
        gain.gain.value = 0.32;
        voice.connect(gain).connect(bus);
        voice.start(start + i * 0.045);
      });
    });
  }

  return { enabled, prepare, play, stop, toggle() {
    stop();
    setEnabled(value => !value);
  }};
}
