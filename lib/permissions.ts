import { browser } from "#imports";
import { isExtension } from "./extension";
import type { SourceId } from "./news-sources";

export const WAKATIME_ORIGIN = "https://wakatime.com/*";

export const NEWS_ORIGINS: Partial<Record<SourceId, string>> = {
  lobsters: "https://lobste.rs/*",
};

export async function hasAccess(origin?: string): Promise<boolean> {
  if (!origin || !isExtension()) return true;
  return browser.permissions.contains({ origins: [origin] });
}

export async function requestAccess(origin?: string): Promise<boolean> {
  if (!origin || !isExtension()) return true;
  return browser.permissions.request({ origins: [origin] });
}

export function watchAccess(onChange: () => void): () => void {
  if (!isExtension()) return () => {};
  browser.permissions.onAdded.addListener(onChange);
  browser.permissions.onRemoved.addListener(onChange);
  return () => {
    browser.permissions.onAdded.removeListener(onChange);
    browser.permissions.onRemoved.removeListener(onChange);
  };
}
