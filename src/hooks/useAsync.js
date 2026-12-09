import { useEffect, useState } from 'react';
import { parseApiError } from '@/utils/errors';

// Executa fn(signal) ao montar e a cada reload(). fn precisa ser uma referência estável.
export function useAsync(fn) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [key, setKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    fn(controller.signal)
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setState({ data: null, loading: false, error: parseApiError(err).message });
      });
    return () => controller.abort();
  }, [fn, key]);

  return { ...state, reload: () => setKey((k) => k + 1) };
}
