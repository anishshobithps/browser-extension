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

export const SOURCE_IDS = ["hackernews", "devto", "lobsters"] as const;

export type SourceId = (typeof SOURCE_IDS)[number];

const json = <T>(url: string, signal?: AbortSignal) => fetchJson<T>(url, { signal });

interface HnHit {
  objectID: string;
  title?: string;
  url?: string;
  points?: number;
  num_comments?: number;
  created_at_i?: number;
}

async function fetchHackerNews(
  limit: number,
  signal?: AbortSignal,
): Promise<NewsItem[]> {
  const { hits } = await json<{ hits: HnHit[] }>(
    `https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=${limit}`,
    signal,
  );
  return hits
    .filter((hit) => hit.title)
    .map((hit) => {
      const commentsUrl = `https://news.ycombinator.com/item?id=${hit.objectID}`;
      return {
        id: `hn-${hit.objectID}`,
        title: hit.title!,
        url: hit.url || commentsUrl,
        commentsUrl,
        points: hit.points,
        comments: hit.num_comments,
        domain: hostFromUrl(hit.url),
        createdAt: hit.created_at_i,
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

export const NEWS_FETCHERS: Record<
  SourceId,
  (limit: number, signal?: AbortSignal) => Promise<NewsItem[]>
> = {
  hackernews: fetchHackerNews,
  devto: fetchDevto,
  lobsters: fetchLobsters,
};
