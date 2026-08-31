import { useCallback, useEffect, useState } from "react";
import { isFresh, readCache, writeCache } from "@/lib/cache";

interface State<T> {
  data: T | null;
  loading: boolean;
  error: boolean;
}

export function useCachedResource<T>(
  key: string,
  ttlMs: number,
  fetcher: (signal: AbortSignal) => Promise<T>,
) {
  const [state, setState] = useState<State<T>>(() => {
    const cached = readCache<T>(key);
    return { data: cached?.data ?? null, loading: !cached, error: false };
  });

  const run = useCallback(
    async (signal: AbortSignal, force: boolean) => {
      const cached = readCache<T>(key);
      if (!force && isFresh(cached, ttlMs)) return;
      try {
        const data = await fetcher(signal);
        if (signal.aborted) return;
        writeCache(key, data);
        setState({ data, loading: false, error: false });
      } catch {
        if (signal.aborted) return;
        setState((s) => ({ ...s, loading: false, error: !s.data }));
      }
    },
    [key, ttlMs, fetcher],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    run(ctrl.signal, false);
    return () => ctrl.abort();
  }, [run]);

  const refresh = useCallback(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: !s.data }));
    run(ctrl.signal, true);
  }, [run]);

  return { ...state, refresh };
}
