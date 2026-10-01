import { useCallback, useEffect, useState } from "react";
import { isFresh, readCache, writeCache } from "@/lib/cache";

interface State<T> {
  data: T | null;
  /** True only while there is no data yet to show — the first load. */
  loading: boolean;
  /** True for any fetch in flight, first load or a later refresh, so a
   *  refresh button has something to animate even when data already exists. */
  refreshing: boolean;
  error: Error | null;
  updatedAt: number | null;
}

export function useCachedResource<T>(
  key: string,
  ttlMs: number,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;

  const [state, setState] = useState<State<T>>(() => {
    const cached = readCache<T>(key);
    return {
      data: cached?.data ?? null,
      loading: enabled && !cached,
      refreshing: enabled && !cached,
      error: null,
      updatedAt: cached?.ts ?? null,
    };
  });

  const run = useCallback(
    async (signal: AbortSignal, force: boolean) => {
      const cached = readCache<T>(key);
      if (!force && isFresh(cached, ttlMs)) return;
      setState((s) => ({ ...s, refreshing: true }));
      try {
        const data = await fetcher(signal);
        if (signal.aborted) return;
        writeCache(key, data);
        setState({ data, loading: false, refreshing: false, error: null, updatedAt: Date.now() });
      } catch (err) {
        if (signal.aborted) return;
        setState((s) => ({
          ...s,
          loading: false,
          refreshing: false,
          error: err instanceof Error ? err : new Error(String(err)),
        }));
      }
    },
    [key, ttlMs, fetcher],
  );

  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    run(ctrl.signal, false);
    return () => ctrl.abort();
  }, [run, enabled]);

  const refresh = useCallback(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    run(ctrl.signal, true);
  }, [run, enabled]);

  return { ...state, refresh };
}
