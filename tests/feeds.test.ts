import { describe, expect, it, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";

const respond = (body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body)));

describe("cache", () => {
  it("shares fresh entries and ignores malformed ones", async () => {
    const { isFresh, readCache, readSharedCache, writeCache, MINUTE } = await import("@/lib/cache");
    await writeCache("demo", [1]);
    expect(readCache("demo")?.data).toEqual([1]);
    expect(isFresh(await readSharedCache("demo"), MINUTE)).toBe(true);
    expect(isFresh({ v: 1, data: 1, ts: Date.now() - 2 * MINUTE }, MINUTE)).toBe(false);
    localStorage.setItem("demo", "{}");
    expect(readCache("demo")).toBeNull();
  });
});

describe("Hacker News", () => {
  it("loads the front page in one request", async () => {
    const fetch = respond({
      hits: [{ objectID: "7", title: "Hello", points: 3, num_comments: 1 }],
    });
    vi.stubGlobal("fetch", fetch);
    const { NEWS_FETCHERS } = await import("@/lib/news-sources");
    const [story] = await NEWS_FETCHERS.hackernews(30);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(story.url).toBe("https://news.ycombinator.com/item?id=7");
  });
});

describe("planned feeds", () => {
  it("covers only widgets on the dashboard", async () => {
    const { plannedFeeds } = await import("@/lib/feeds");
    const { DEFAULTS } = await import("@/lib/settings");
    const settings = { ...DEFAULTS, dashboard: [{ i: "github", x: 0, y: 0, w: 3, h: 5 }] };
    expect(plannedFeeds(settings, "waka_key").map((f) => f.key)).toEqual(["github:trending"]);
  });

  it("keeps the API key out of cache keys", async () => {
    const { wakatimeFeed } = await import("@/lib/feeds");
    const { key } = wakatimeFeed("waka_abcd1234");
    expect(key).not.toContain("1234");
    expect(key).not.toBe(wakatimeFeed("waka_other").key);
  });
});

describe("background refresh", () => {
  it("skips sites without access and fills the shared cache for the rest", async () => {
    vi.spyOn(fakeBrowser.permissions, "contains").mockImplementation(async () => false);
    const fetch = vi.fn(async (url: string) =>
      new Response(JSON.stringify(url.includes("algolia") ? { hits: [] } : url.includes("github") ? { items: [] } : [])),
    );
    vi.stubGlobal("fetch", fetch);
    const { refreshFeeds } = await import("@/lib/refresh");
    const { readSharedCache } = await import("@/lib/cache");
    await refreshFeeds();
    const urls = fetch.mock.calls.map(([url]) => url);
    expect(urls.some((url) => url.includes("lobste.rs"))).toBe(false);
    expect(urls).toHaveLength(3);
    expect(await readSharedCache("github:trending")).not.toBeNull();

    await refreshFeeds();
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
