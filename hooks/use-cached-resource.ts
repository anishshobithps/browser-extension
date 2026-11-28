import { useCallback, useEffect, useState } from "react";
import {
  isFresh,
  mirrorCache,
  readCache,
  readSharedCache,
  watchSharedCache,
  writeCache,
  type CacheEntry,
} from "@/lib/cache";

interface State<T> {
  data: T | null;
  refreshing: boolean;
  error: Error | null;
  updatedAt: number | null;
}

function fromCache<T>(key: string): State<T> {
  const cached = readCache<T>(key);
  return {
    data: cached?.data ?? null,
    refreshing: false,
    error: null,
    updatedAt: cached?.ts ?? null,
  };
}

export function useCachedResource<T>(
  key: string,
  ttlMs: number,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  const [state, setState] = useState<State<T>>(() => fromCache<T>(key));

  const run = useCallback(
    async (signal: AbortSignal, force: boolean) => {
      if (!force && isFresh(readCache<T>(key), ttlMs)) return;
      setState((s) => ({ ...s, refreshing: true }));
      try {
        const data = await fetcher(signal);
        if (signal.aborted) return;
        void writeCache(key, data);
        setState({ data, refreshing: false, error: null, updatedAt: Date.now() });
      } catch (err) {
        if (signal.aborted) return;
        setState((s) => ({
          ...s,
          refreshing: false,
          error: err instanceof Error ? err : new Error(String(err)),
        }));
      }
    },
    [key, ttlMs, fetcher],
  );

  const adopt = useCallback(
    (entry: CacheEntry<T> | null) => {
      if (!entry || entry.ts <= (readCache<T>(key)?.ts ?? 0)) return;
      mirrorCache(key, entry);
      setState({ data: entry.data, refreshing: false, error: null, updatedAt: entry.ts });
    },
    [key],
  );

  useEffect(() => {
    setState(fromCache<T>(key));
    if (!enabled) return;
    const ctrl = new AbortController();
    const unwatch = watchSharedCache<T>(key, adopt);
    void readSharedCache<T>(key).then((entry) => {
      if (ctrl.signal.aborted) return;
      adopt(entry);
      return run(ctrl.signal, false);
    });
    return () => {
      ctrl.abort();
      unwatch();
    };
  }, [key, adopt, run, enabled]);

  const refresh = useCallback(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    void run(ctrl.signal, true);
  }, [run, enabled]);

  const loading = enabled && state.data === null && !state.error;

  return { ...state, loading, refresh };
}
