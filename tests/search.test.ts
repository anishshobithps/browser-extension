import { describe, expect, it, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";

const bangs = [{ prefix: "gh", label: "GitHub", url: "https://github.com/search?q=%s" }];

function stubBrowserSearch() {
  const query = vi.fn(async () => {});
  Object.assign(fakeBrowser, { search: { query } });
  const assign = vi.fn();
  vi.stubGlobal("window", { location: { assign } });
  return { query, assign };
}

describe("search", () => {
  it("expands bangs", async () => {
    const { bangUrl } = await import("@/lib/search");
    expect(bangUrl("GH wxt dev", bangs)).toBe("https://github.com/search?q=wxt%20dev");
    expect(bangUrl("gh", bangs)).toBeNull();
    expect(bangUrl("ghost story", bangs)).toBeNull();
  });

  it("sends plain text to the default search engine", async () => {
    const { query, assign } = stubBrowserSearch();
    const { runSearch } = await import("@/lib/search");
    await runSearch("  weather today ", bangs);
    expect(query).toHaveBeenCalledWith({ text: "weather today", disposition: "CURRENT_TAB" });
    expect(assign).not.toHaveBeenCalled();
  });

  it("opens bang results directly", async () => {
    const { query, assign } = stubBrowserSearch();
    const { runSearch } = await import("@/lib/search");
    await runSearch("gh wxt", bangs);
    expect(assign).toHaveBeenCalledWith("https://github.com/search?q=wxt");
    expect(query).not.toHaveBeenCalled();
  });
});
