import { browser } from "#imports";
import { isExtension } from "./extension";
import type { Bang } from "./settings";

export function matchBang(input: string, bangs: Bang[]): Bang | null {
  const first = input.trimStart().split(" ")[0]?.toLowerCase();
  if (!first) return null;
  return bangs.find((b) => b.prefix.toLowerCase() === first) ?? null;
}

export function bangUrl(input: string, bangs: Bang[]): string | null {
  const trimmed = input.trim();
  const bang = matchBang(trimmed, bangs);
  if (!bang) return null;
  const query = trimmed.slice(bang.prefix.length).trim();
  return query ? bang.url.replace("%s", encodeURIComponent(query)) : null;
}

export async function runSearch(input: string, bangs: Bang[]): Promise<void> {
  const text = input.trim();
  if (!text) return;
  const url = bangUrl(text, bangs);
  if (url) return window.location.assign(url);
  if (isExtension()) {
    return browser.search.query({ text, disposition: "CURRENT_TAB" });
  }
  window.location.assign(`https://duckduckgo.com/?q=${encodeURIComponent(text)}`);
}
