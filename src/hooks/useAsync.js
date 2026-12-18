import { useCallback, useEffect, useRef, useState } from 'react';

/** Loads data whenever deps change. Late answers from older requests are ignored. */
export function useAsync(load, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const latest = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const callback = useCallback(load, deps);

  const reload = useCallback(async ({ quiet = false } = {}) => {
    latest.current += 1;
    const ticket = latest.current;
    if (!quiet) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await callback();
      if (ticket === latest.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (ticket === latest.current) setState((s) => (quiet ? s : { ...s, loading: false, error }));
    }
  }, [callback]);

  useEffect(() => {
    reload();
    return () => { latest.current += 1; };
  }, [reload]);

  const setData = useCallback((update) => setState((s) => ({ ...s, data: typeof update === 'function' ? update(s.data) : update })), []);
  return { ...state, reload, setData };
}
