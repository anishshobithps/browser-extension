import { isFresh, readSharedCache, writeCache } from "./cache";
import { plannedFeeds, type Feed } from "./feeds";
import { hasAccess } from "./permissions";
import { settingsStore } from "./settings";
import { wakatimeKeyStore } from "./wakatime-key";

async function refreshFeed(feed: Feed<unknown>): Promise<void> {
  if (!(await hasAccess(feed.origin))) return;
  if (isFresh(await readSharedCache(feed.key), feed.ttl)) return;
  await writeCache(feed.key, await feed.fetch());
}

export async function refreshFeeds(): Promise<void> {
  await Promise.all([settingsStore.hydrate(), wakatimeKeyStore.hydrate()]);
  const feeds = plannedFeeds(settingsStore.get(), wakatimeKeyStore.get().trim());
  await Promise.allSettled(feeds.map(refreshFeed));
}
