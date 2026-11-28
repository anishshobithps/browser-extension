import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BUILD = path.resolve(".output/chrome-mv3");
const OUT = path.resolve("docs/screenshots");
const NOW = new Date("2026-11-30T09:41:00");
const VIEWPORT = { width: 1440, height: 900 };
const HOUR = 3600;

const ago = (hours) => Math.floor(NOW.getTime() / 1000 - hours * HOUR);
const iso = (hours) => new Date(ago(hours) * 1000).toISOString();

const FRONT_PAGE = [
  ["Show HN: A terminal timer that fits in two hundred lines", 412, 138],
  ["Our build got three times faster after deleting one plugin", 368, 201],
  ["Keeping SQLite happy when every request writes", 297, 94],
  ["The quiet return of the personal homepage", 251, 176],
  ["A visual guide to how font hinting works", 188, 41],
  ["Postmortem: the cron job that only failed on leap days", 164, 73],
  ["Why we moved our queue back into the database", 139, 88],
  ["Reading a compiler one pass at a time", 117, 29],
];

const ARTICLES = [
  "Container queries changed how I write components",
  "Ten keyboard habits that made me faster",
  "What I learned shipping my first browser extension",
  "Stop re-rendering the whole page for a clock",
  "A gentle introduction to the OKLCH color space",
  "Testing storage migrations before your users do",
];

const LOBSTERS = [
  "Writing a tiny allocator for fun",
  "Structured concurrency, explained with queues",
  "The case for boring release scripts",
  "How terminals actually draw a cursor",
  "Notes on reproducible dotfiles",
];

const REPOS = [
  ["demo-labs/ledger-cli", "Plain-text bookkeeping from your terminal", "Rust", 4820],
  ["demo-labs/paperplane", "Send files between machines with one command", "Go", 3114],
  ["example-dev/tilewind", "A tiling window manager you can read in an afternoon", "C", 2687],
  ["example-dev/inkpad", "Offline-first notes that sync through a folder", "TypeScript", 2231],
  ["sample-org/queryloom", "Typed queries without a code generation step", "TypeScript", 1904],
  ["sample-org/kettle", "Tiny task runner for polyglot repositories", "Python", 1558],
  ["demo-labs/fernglas", "Search large log files without an index", "Rust", 1327],
  ["example-dev/shoal", "A shell history that learns your projects", "Zig", 1096],
  ["sample-org/lintel", "Opinionated accessibility checks for CI", "JavaScript", 903],
  ["demo-labs/orrery", "Plot orbits from a CSV file", "Julia", 771],
];

const TASKS = [
  ["Review the open pull request", false],
  ["Write release notes", false],
  ["Book a dentist appointment", true],
];

const slices = (entries) =>
  entries.map(([name, hours, percent]) => ({
    name,
    percent,
    total_seconds: hours * HOUR,
  }));

const day = (offset) =>
  new Date(NOW.getTime() - offset * 24 * HOUR * 1000).toISOString().slice(0, 10);

const WAKATIME = {
  "/api/v1/users/current/stats/last_7_days": {
    data: {
      human_readable_total: "26 hrs 40 mins",
      human_readable_daily_average: "3 hrs 48 mins",
      total_seconds: 26.7 * HOUR,
      daily_average: 3.8 * HOUR,
      best_day: { date: day(2), total_seconds: 6.2 * HOUR },
      languages: slices([["TypeScript", 17, 64], ["CSS", 5, 19], ["Rust", 3, 11], ["Markdown", 1.7, 6]]),
      projects: slices([["new-tab", 19, 71], ["dotfiles", 7.7, 29]]),
      editors: slices([["VS Code", 22, 82], ["Neovim", 4.7, 18]]),
    },
  },
  "/api/v1/users/current/summaries": {
    data: [2.4, 4.1, 3.3, 5.0, 6.2, 1.8, 3.9].map((hours, index) => ({
      range: { date: day(6 - index) },
      grand_total: { total_seconds: hours * HOUR },
    })),
  },
  "/api/v1/users/current/all_time_since_today": { data: { text: "1,240 hrs" } },
};

const RESPONSES = {
  "hn.algolia.com": () => ({
    hits: FRONT_PAGE.map(([title, points, comments], index) => ({
      objectID: String(index + 1),
      title,
      url: `https://example.com/story-${index + 1}`,
      points,
      num_comments: comments,
      created_at_i: ago(index + 1),
    })),
  }),
  "dev.to": () =>
    ARTICLES.map((title, index) => ({
      id: index + 1,
      title,
      url: `https://dev.to/demo/article-${index + 1}`,
      public_reactions_count: 140 - index * 17,
      comments_count: 32 - index * 4,
      published_timestamp: iso(index * 7 + 3),
    })),
  "lobste.rs": () =>
    LOBSTERS.map((title, index) => ({
      short_id: `demo${index}`,
      title,
      url: `https://example.org/post-${index + 1}`,
      score: 74 - index * 9,
      comment_count: 21 - index * 3,
      comments_url: `https://lobste.rs/s/demo${index}`,
      created_at: iso(index * 3 + 2),
    })),
  "api.github.com": () => ({
    items: REPOS.map(([name, description, language, stars], index) => ({
      id: index + 1,
      full_name: name,
      description,
      language,
      stargazers_count: stars,
      html_url: `https://github.com/${name}`,
    })),
  }),
  "api.open-meteo.com": () => ({
    current: {
      temperature_2m: 18,
      apparent_temperature: 17,
      relative_humidity_2m: 62,
      wind_speed_10m: 11,
      weather_code: 2,
      is_day: 1,
    },
  }),
  "air-quality-api.open-meteo.com": () => ({ current: { us_aqi: 34, pm2_5: 8 } }),
  "api.bigdatacloud.net": () => ({ city: "Harbor City", countryCode: "ZZ" }),
  "wakatime.com": (url) => WAKATIME[url.pathname],
};

async function demoBuild() {
  const dir = await mkdtemp(path.join(tmpdir(), "new-tab-shots-"));
  await cp(BUILD, dir, { recursive: true });
  const file = path.join(dir, "manifest.json");
  const manifest = JSON.parse(await readFile(file, "utf8"));
  manifest.host_permissions = manifest.optional_host_permissions;
  await writeFile(file, JSON.stringify(manifest));
  return dir;
}

async function launch(build) {
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    locale: "en-US",
    geolocation: { latitude: 0, longitude: 0 },
    permissions: ["geolocation"],
    args: [`--disable-extensions-except=${build}`, `--load-extension=${build}`],
  });
  await context.clock.setFixedTime(NOW);
  await context.route(/^https?:\/\//, (route) => {
    const url = new URL(route.request().url());
    const body = RESPONSES[url.hostname]?.(url);
    return body
      ? route.fulfill({ json: body, headers: { "access-control-allow-origin": "*" } })
      : route.abort();
  });
  return context;
}

async function seed(context, origin) {
  const page = await context.newPage();
  await page.goto(`${origin}/popup.html`);
  await page.evaluate((tasks) => {
    return chrome.storage.local.set({
      "newtab:wakatime-key": "waka_demo",
      "newtab:todos:v1": tasks.map(([text, done], index) => ({ id: String(index), text, done })),
    });
  }, TASKS);
  await page.close();
}

async function save(page, name) {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  await sharp(await page.screenshot())
    .resize({ width: 2000 })
    .webp({ quality: 86 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(`saved ${name}.webp`);
}

async function shoot(context, origin, theme) {
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.goto(`${origin}/newtab.html`);
  for (const text of [FRONT_PAGE[0][0], REPOS[0][0].split("/")[1], "26 hrs 40 mins", "18°"]) {
    await page.getByText(text).first().waitFor();
  }
  await save(page, `dashboard-${theme}`);
  await page.goto(`${origin}/options.html`);
  await page.getByRole("tab", { name: "Widgets" }).click();
  await page.getByText("feeding your News widget").waitFor();
  await save(page, `settings-${theme}`);
  await page.close();
}

await mkdir(OUT, { recursive: true });
const build = await demoBuild();
const context = await launch(build);
const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
const origin = `chrome-extension://${new URL(worker.url()).host}`;
await seed(context, origin);
for (const theme of ["dark", "light"]) await shoot(context, origin, theme);
await context.close();
await rm(build, { recursive: true, force: true });
