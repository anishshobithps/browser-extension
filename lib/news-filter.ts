import { SOURCE_IDS, type SourceId } from "./news-sources";
import { createSyncedStore } from "./synced-store";

export type NewsFilter = "all" | SourceId;

export function parseNewsFilter(raw: unknown): NewsFilter {
  return SOURCE_IDS.find((id) => id === raw) ?? "all";
}

export const newsFilterStore = createSyncedStore("newtab:news-filter:v1", parseNewsFilter);
