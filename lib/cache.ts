/**
 * Bump whenever a cached payload's shape changes. Entries written by an older
 * schema are ignored on read, so a fresh fetch replaces them, this prevents a
 * stale-shape object (e.g. one missing a field a component now reads) from
 * being handed to the UI and crashing it.
 */
const CACHE_VERSION = 1;

interface CacheEntry<T> {
  v: number;
  data: T;
  ts: number;
}

export function readCache<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (typeof parsed?.ts !== "number") return null;
    if (parsed.v !== CACHE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ v: CACHE_VERSION, data, ts: Date.now() }),
    );
  } catch {
    return;
  }
}

export function isFresh(entry: CacheEntry<unknown> | null, ttlMs: number): boolean {
  return !!entry && Date.now() - entry.ts < ttlMs;
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
