import { useEffect, useState } from 'react';
import { api } from '../api';

/**
 * Fetch `path` whenever `deps` change. Ignores stale responses.
 * Returns { data, loading, error, reload }.
 */
export default function useFetch(path, params, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api(path, { params })
      .then((data) => !cancelled && setState({ data, loading: false, error: '' }))
      .catch((e) => !cancelled && setState({ data: null, loading: false, error: e.message }));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick, ...deps]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
