import { MINUTE } from "./cache";
import { hasWidget } from "./dashboard";
import { fetchTrending, type Repo } from "./github";
import { NEWS_FETCHERS, type NewsItem, type SourceId } from "./news-sources";
import { NEWS_ORIGINS, WAKATIME_ORIGIN } from "./permissions";
import type { Settings } from "./settings";
import { fetchWakatime, type WakatimeStats } from "./wakatime";

export interface Feed<T> {
  key: string;
  ttl: number;
  origin?: string;
  fetch: (signal?: AbortSignal) => Promise<T>;
}

const FEED_LIMIT = 30;

export function newsFeed(id: SourceId): Feed<NewsItem[]> {
  return {
    key: `news:${id}`,
    ttl: 10 * MINUTE,
    origin: NEWS_ORIGINS[id],
    fetch: (signal) => NEWS_FETCHERS[id](FEED_LIMIT, signal),
  };
}

export const TRENDING_FEED: Feed<Repo[]> = {
  key: "github:trending",
  ttl: 30 * MINUTE,
  fetch: (signal) => fetchTrending(FEED_LIMIT, signal),
};

function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function wakatimeFeed(apiKey: string): Feed<WakatimeStats> {
  return {
    key: `wakatime:${fingerprint(apiKey)}`,
    ttl: 30 * MINUTE,
    origin: WAKATIME_ORIGIN,
    fetch: (signal) => fetchWakatime(apiKey, signal),
  };
}

export function plannedFeeds(settings: Settings, apiKey: string): Feed<unknown>[] {
  const placed = (type: string) => hasWidget(settings.dashboard, type);
  return [
    ...(placed("news") ? settings.newsSources.map(newsFeed) : []),
    ...(placed("github") ? [TRENDING_FEED] : []),
    ...(placed("wakatime") && apiKey ? [wakatimeFeed(apiKey)] : []),
  ];
}
