import type { ComponentType, SVGProps } from "react";
import { SiDevdotto, SiLobsters, SiYcombinator } from "react-icons/si";
import { hostFromUrl } from "./format";
import { fetchJson } from "./http";

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  commentsUrl?: string;
  points?: number;
  comments?: number;
  domain?: string;
  createdAt?: number;
  source: SourceId;
  /** Set when the same story also appeared on another enabled source, so
   *  the merged feed can surface it once with every source it ran on. */
  also?: Array<{ source: SourceId; commentsUrl?: string }>;
}

export type SourceId = "hackernews" | "devto" | "lobsters";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export interface NewsSource {
  id: SourceId;
  name: string;
  /** Short label for compact filters and the source gutter. */
  short: string;
  homepage: string;
  icon: IconType;
  fetch: (limit: number, signal?: AbortSignal) => Promise<NewsItem[]>;
}

const json = <T>(url: string, signal?: AbortSignal) => fetchJson<T>(url, { signal });

interface HnItem {
  id: number;
  title?: string;
  url?: string;
  score?: number;
  descendants?: number;
  time?: number;
}

async function fetchHackerNews(
  limit: number,
  signal?: AbortSignal,
): Promise<NewsItem[]> {
  const ids = await json<number[]>(
    "https://hacker-news.firebaseio.com/v0/topstories.json",
    signal,
  );
  const items = await Promise.all(
    ids
      .slice(0, limit)
      .map((id) =>
        json<HnItem>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, signal),
      ),
  );
  return items
    .filter((it) => it?.title)
    .map((it) => {
      const commentsUrl = `https://news.ycombinator.com/item?id=${it.id}`;
      return {
        id: `hn-${it.id}`,
        title: it.title!,
        url: it.url ?? commentsUrl,
        commentsUrl,
        points: it.score,
        comments: it.descendants,
        domain: hostFromUrl(it.url),
        createdAt: it.time,
        source: "hackernews" as const,
      };
    });
}

interface DevtoArticle {
  id: number;
  title: string;
  url: string;
  public_reactions_count: number;
  comments_count: number;
  published_timestamp: string;
}

async function fetchDevto(
  limit: number,
  signal?: AbortSignal,
): Promise<NewsItem[]> {
  const articles = await json<DevtoArticle[]>(
    `https://dev.to/api/articles?per_page=${limit}&top=7`,
    signal,
  );
  return articles.map((a) => ({
    id: `devto-${a.id}`,
    title: a.title,
    url: a.url,
    commentsUrl: `${a.url}#comments`,
    points: a.public_reactions_count,
    comments: a.comments_count,
    domain: "dev.to",
    createdAt: a.published_timestamp
      ? Math.floor(new Date(a.published_timestamp).getTime() / 1000)
      : undefined,
    source: "devto" as const,
  }));
}

interface LobstersStory {
  short_id: string;
  title: string;
  url: string;
  score: number;
  comment_count: number;
  comments_url: string;
  created_at: string;
}

async function fetchLobsters(
  limit: number,
  signal?: AbortSignal,
): Promise<NewsItem[]> {
  const stories = await json<LobstersStory[]>(
    "https://lobste.rs/hottest.json",
    signal,
  );
  return stories.slice(0, limit).map((s) => ({
    id: `lob-${s.short_id}`,
    title: s.title,
    url: s.url || s.comments_url,
    commentsUrl: s.comments_url,
    points: s.score,
    comments: s.comment_count,
    domain: hostFromUrl(s.url) || "lobste.rs",
    createdAt: s.created_at
      ? Math.floor(new Date(s.created_at).getTime() / 1000)
      : undefined,
    source: "lobsters" as const,
  }));
}

/** The news source catalog. Adding a source is one entry here plus its host
 *  in `wxt.config.ts`'s `host_permissions` — the unified feed, the filter,
 *  and the per-source config checkboxes all read from this one registry. */
export const SOURCES: NewsSource[] = [
  {
    id: "hackernews",
    name: "Hacker News",
    short: "HN",
    homepage: "https://news.ycombinator.com",
    icon: SiYcombinator,
    fetch: fetchHackerNews,
  },
  {
    id: "devto",
    name: "DEV",
    short: "DEV",
    homepage: "https://dev.to",
    icon: SiDevdotto,
    fetch: fetchDevto,
  },
  {
    id: "lobsters",
    name: "Lobsters",
    short: "Lobsters",
    homepage: "https://lobste.rs",
    icon: SiLobsters,
    fetch: fetchLobsters,
  },
];

export const SOURCE_IDS = SOURCES.map((s) => s.id);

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
