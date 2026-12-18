import { useEffect, useRef } from 'react';

/** Calls back on an interval while active. Waits for each call to finish before the next. */
export function usePolling(callback, active, interval = 1000) {
  const saved = useRef(callback);
  useEffect(() => { saved.current = callback; });
  useEffect(() => {
    if (!active) return undefined;
    let timer;
    let stopped = false;
    const tick = async () => {
      await saved.current();
      if (!stopped) timer = setTimeout(tick, interval);
    };
    timer = setTimeout(tick, interval);
    return () => { stopped = true; clearTimeout(timer); };
  }, [active, interval]);
}
