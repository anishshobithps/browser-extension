import type { Page } from "@playwright/test";
import type { browser } from "wxt/browser";
import { expect, test } from "./extension";

declare const chrome: typeof browser;

const SETTINGS = "newtab:settings:v1";

const firstContentfulPaint = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list, observer) => {
          const entry = list.getEntriesByName("first-contentful-paint")[0];
          if (!entry) return;
          observer.disconnect();
          resolve(entry.startTime);
        }).observe({ type: "paint", buffered: true });
      }),
  );

test("new tab shows the dashboard and asks before reaching Lobsters", async ({ open, errors }) => {
  const page = await open("newtab");
  await expect(page.getByText("Stubbed front page story")).toBeVisible();
  await expect(page.getByText("stubbed-repo")).toBeVisible();
  await expect(page.getByText("Lobsters needs access")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Search" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("customize mode survives closing the widget picker", async ({ open, errors }) => {
  const page = await open("newtab");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Customize" }).click();
  await page.getByRole("button", { name: "Widgets", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Widgets" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Widgets" })).toBeHidden();
  await expect(page.getByText("Customizing")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Customizing")).toBeHidden();
  expect(errors).toEqual([]);
});

test("settings saved by the previous version move to extension storage", async ({ open }) => {
  const seed = await open("popup");
  await seed.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify({ displayName: "Ada", wakatimeApiKey: "waka_old" }));
  }, SETTINGS);
  await seed.close();
  const page = await open("options");
  await expect(page.getByRole("textbox", { name: "Display name" })).toHaveValue("Ada");
  await expect
    .poll(() => page.evaluate(() => chrome.storage.local.get(null)))
    .toMatchObject({
      [SETTINGS]: { displayName: "Ada" },
      "newtab:wakatime-key": "waka_old",
    });
  expect(await page.evaluate((key) => localStorage.getItem(key), SETTINGS)).not.toContain("waka_old");
});

test("a change in settings reaches an open new tab", async ({ open, errors }) => {
  const newtab = await open("newtab");
  await newtab.setViewportSize({ width: 1440, height: 900 });
  const options = await open("options");
  await options.getByRole("textbox", { name: "Display name" }).fill("Grace");
  await options.getByRole("button", { name: "Save" }).click();
  await expect(newtab.getByText(/Grace/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("every settings section renders", async ({ open, errors }) => {
  const page = await open("options");
  for (const name of ["General", "Widgets", "Search Bangs", "Quick Links", "WakaTime", "About"]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("popup renders", async ({ open, errors }) => {
  const page = await open("popup");
  await expect(page.getByRole("button", { name: /Open new tab/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("background schedules a refresh with minimal permissions", async ({ open }) => {
  const page = await open("popup");
  await expect
    .poll(() => page.evaluate(() => chrome.alarms.get("refresh-feeds")))
    .toMatchObject({ periodInMinutes: 15 });
  const manifest = await page.evaluate(() => chrome.runtime.getManifest());
  expect(manifest.host_permissions).toBeUndefined();
});

test("a warm new tab paints quickly", async ({ context, open }) => {
  await context.unrouteAll();
  await context.setOffline(true);
  const samples: number[] = [];
  for (let run = 0; run < 7; run++) {
    const page = await open("newtab");
    samples.push(await firstContentfulPaint(page));
    await page.close();
  }
  const median = samples.slice(2).sort((a, b) => a - b)[2];
  console.log(`warm first contentful paint: ${Math.round(median)}ms`);
  expect(median).toBeLessThan(200);
});
