import path from "node:path";
import { test as base, chromium, type BrowserContext, type Page } from "@playwright/test";

const BUILD = path.resolve(".output/chrome-mv3");

const FIXTURES: Record<string, unknown> = {
  "hn.algolia.com": {
    hits: [{ objectID: "1", title: "Stubbed front page story", points: 10, num_comments: 2 }],
  },
  "dev.to": [],
  "api.github.com": {
    items: [
      {
        id: 1,
        full_name: "octo/stubbed-repo",
        description: "A fixture",
        language: "TypeScript",
        stargazers_count: 5,
        html_url: "https://github.com/octo/stubbed-repo",
      },
    ],
  },
  "api.open-meteo.com": {
    current: {
      temperature_2m: 21,
      apparent_temperature: 22,
      relative_humidity_2m: 50,
      wind_speed_10m: 5,
      weather_code: 0,
      is_day: 1,
    },
  },
  "air-quality-api.open-meteo.com": { current: { us_aqi: 20, pm2_5: 4 } },
  "api.bigdatacloud.net": { city: "Fixture City", countryCode: "ZZ" },
  "ipwho.is": { latitude: 0, longitude: 0, city: "Fixture City", country_code: "ZZ" },
};

async function stubNetwork(context: BrowserContext) {
  await context.route(/^https?:\/\//, (route) => {
    const { hostname } = new URL(route.request().url());
    const body = FIXTURES[hostname];
    return body
      ? route.fulfill({ json: body, headers: { "access-control-allow-origin": "*" } })
      : route.abort();
  });
}

export const test = base.extend<{
  context: BrowserContext;
  extensionId: string;
  errors: string[];
  open: (name: "newtab" | "options" | "popup") => Promise<Page>;
}>({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      args: [`--disable-extensions-except=${BUILD}`, `--load-extension=${BUILD}`],
    });
    await stubNetwork(context);
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },
  errors: async ({}, use) => {
    await use([]);
  },
  open: async ({ context, extensionId, errors }, use) => {
    await use(async (name) => {
      const page = await context.newPage();
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto(`chrome-extension://${extensionId}/${name}.html`);
      return page;
    });
  },
});

export { expect } from "@playwright/test";
