import type { ComponentType, SVGProps } from "react";
import { SiDevdotto, SiLobsters, SiYcombinator } from "react-icons/si";
import type { NewsItem, SourceId } from "./news-sources";

export type { NewsItem, SourceId } from "./news-sources";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export interface NewsSource {
  id: SourceId;
  name: string;
  short: string;
  icon: IconType;
}

export const SOURCES: NewsSource[] = [
  { id: "hackernews", name: "Hacker News", short: "HN", icon: SiYcombinator },
  { id: "devto", name: "DEV", short: "DEV", icon: SiDevdotto },
  { id: "lobsters", name: "Lobsters", short: "Lobsters", icon: SiLobsters },
];

export function sourceById(id: string): NewsSource | undefined {
  return SOURCES.find((s) => s.id === id);
}

/** Normalizes a URL for de-duplication across sources: no scheme, no `www.`,
 *  no trailing slash or query/hash — two links to the same article often
 *  differ only in tracking params or protocol. */
function dedupeKey(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname}`.replace(/\/+$/, "");
  } catch {
    return url;
  }
}

/**
 * Interleaves per-source results into one feed, preserving each source's own
 * ranking (points/score aren't comparable across sources, so this merges by
 * position — each source's #1 before anyone's #2 — rather than re-sorting by
 * a number that doesn't mean the same thing twice). A story posted to more
 * than one enabled source appears once, under whichever source ranked it
 * highest, with the rest recorded in `also`.
 */
export function mergeFeeds(bySource: Partial<Record<SourceId, NewsItem[]>>): NewsItem[] {
  const lists = SOURCES.map((s) => bySource[s.id] ?? []).filter((l) => l.length > 0);
  const seen = new Map<string, NewsItem>();
  const merged: NewsItem[] = [];

  const maxLen = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of lists) {
      const item = list[i];
      if (!item) continue;
      const key = dedupeKey(item.url);
      const existing = seen.get(key);
      if (existing) {
        existing.also = [...(existing.also ?? []), { source: item.source, commentsUrl: item.commentsUrl }];
        continue;
      }
      seen.set(key, item);
      merged.push(item);
    }
  }
  return merged;
}
