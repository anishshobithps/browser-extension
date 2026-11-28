import { storage } from "#imports";
import { isExtension } from "./extension";
import { readLocal, writeLocal } from "./local";

export interface SyncedStore<T> {
  get: () => T;
  set: (next: T) => Promise<void>;
  isReady: () => boolean;
  hydrate: () => Promise<void>;
  subscribe: (listener: () => void) => () => void;
}

export function createSyncedStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  { mirror = true }: { mirror?: boolean } = {},
): SyncedStore<T> {
  const area = `local:${key}` as const;
  const listeners = new Set<() => void>();
  const usesMirror = () => mirror || !isExtension();
  const readMirror = () => parse(usesMirror() ? readLocal(key) : null);

  let current: T | undefined;
  let ready = !isExtension();
  let writes = 0;
  let stopWatching: (() => void) | undefined;

  const get = () => (current ??= readMirror());

  const apply = (next: T) => {
    const changed = JSON.stringify(next) !== JSON.stringify(get());
    const becameReady = !ready;
    ready = true;
    if (!changed && !becameReady) return;
    current = next;
    if (changed && usesMirror()) writeLocal(key, next);
    listeners.forEach((listener) => listener());
  };

  const set = async (next: T) => {
    writes += 1;
    apply(next);
    if (isExtension()) await storage.setItem(area, next);
  };

  const hydrate = async () => {
    if (!isExtension()) return;
    const seen = writes;
    const stored = await storage.getItem(area);
    if (seen !== writes) return;
    if (stored !== null) return apply(parse(stored));
    if (!usesMirror() || readLocal(key) === null) return apply(get());
    const seed = readMirror();
    await storage.setItem(area, seed);
    if (seen === writes) apply(seed);
  };

  const watch = () => {
    if (isExtension()) {
      return storage.watch(area, (stored) => apply(parse(stored)));
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) apply(readMirror());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (!stopWatching) {
      stopWatching = watch();
      void hydrate();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size > 0) return;
      stopWatching?.();
      stopWatching = undefined;
    };
  };

  return { get, set, isReady: () => ready, hydrate, subscribe };
}
