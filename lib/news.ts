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
}

export type SourceId = "hackernews" | "devto" | "lobsters";

export interface NewsSource {
  id: SourceId;
  name: string;
  homepage: string;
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
  }));
}

export const SOURCES: NewsSource[] = [
  {
    id: "hackernews",
    name: "Hacker News",
    homepage: "https://news.ycombinator.com",
    fetch: fetchHackerNews,
  },
  {
    id: "devto",
    name: "DEV",
    homepage: "https://dev.to",
    fetch: fetchDevto,
  },
  {
    id: "lobsters",
    name: "Lobsters",
    homepage: "https://lobste.rs",
    fetch: fetchLobsters,
  },
];
