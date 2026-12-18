import { useCallback, useEffect, useRef, useState } from "react";

/* Stopwatch: start() on the first drag, stop() returns the elapsed ms. */
export function useTimer() {
  const [ms, setMs] = useState(0);
  const startedAt = useRef(0);
  const interval = useRef(null);

  const clear = () => { clearInterval(interval.current); interval.current = null; };

  const start = useCallback(() => {
    if (startedAt.current) return;
    startedAt.current = Date.now();
    interval.current = setInterval(() => setMs(Date.now() - startedAt.current), 100);
  }, []);

  const stop = useCallback(() => {
    clear();
    const elapsed = startedAt.current ? Date.now() - startedAt.current : 0;
    setMs(elapsed);
    return elapsed;
  }, []);

  const reset = useCallback(() => { clear(); startedAt.current = 0; setMs(0); }, []);

  useEffect(() => clear, []);

  return { ms, setMs, start, stop, reset };
}
