import { storage } from "#imports";
import { isExtension } from "./extension";
import { readLocal, writeLocal } from "./local";

const CACHE_VERSION = 1;

export interface CacheEntry<T> {
  v: number;
  data: T;
  ts: number;
}

const sharedKey = (key: string) => `local:cache:${key}` as const;

function validEntry<T>(raw: unknown): CacheEntry<T> | null {
  const entry = raw as CacheEntry<T> | null;
  if (typeof entry?.ts !== "number") return null;
  return entry.v === CACHE_VERSION ? entry : null;
}

export function readCache<T>(key: string): CacheEntry<T> | null {
  return validEntry<T>(readLocal(key));
}

export function mirrorCache<T>(key: string, entry: CacheEntry<T>): void {
  if (typeof localStorage !== "undefined") writeLocal(key, entry);
}

export async function writeCache<T>(key: string, data: T): Promise<void> {
  const entry = { v: CACHE_VERSION, data, ts: Date.now() };
  mirrorCache(key, entry);
  if (isExtension()) await storage.setItem(sharedKey(key), entry);
}

export async function readSharedCache<T>(key: string): Promise<CacheEntry<T> | null> {
  if (!isExtension()) return null;
  return validEntry<T>(await storage.getItem(sharedKey(key)));
}

export function watchSharedCache<T>(
  key: string,
  onEntry: (entry: CacheEntry<T> | null) => void,
): () => void {
  if (!isExtension()) return () => {};
  return storage.watch(sharedKey(key), (raw) => onEntry(validEntry<T>(raw)));
}

export function isFresh(entry: CacheEntry<unknown> | null, ttlMs: number): boolean {
  return !!entry && Date.now() - entry.ts < ttlMs;
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
