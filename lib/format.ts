export function relativeTime(unixSeconds?: number): string {
  if (!unixSeconds) return "";
  const diff = Date.now() / 1000 - unixSeconds;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

/** "Updated 3m ago" for a refresh button's tooltip — `updatedAtMs` is the
 *  millisecond timestamp `useCachedResource` reports, `null` before the
 *  first successful fetch. */
export function updatedLabel(updatedAtMs: number | null): string {
  if (!updatedAtMs) return "Not loaded yet";
  const rel = relativeTime(Math.floor(updatedAtMs / 1000));
  return rel === "just now" ? "Updated just now" : `Updated ${rel} ago`;
}

export function hostFromUrl(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function compact(n?: number): string {
  if (n == null) return "0";
  if (n < 1000) return String(n);
  return `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}k`;
}
