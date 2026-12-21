<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/wordmark-dark.svg">
  <img src="./docs/wordmark-light.svg" alt="New Tab" width="560">
</picture>

A browser extension that turns your new tab into a dashboard you arrange yourself.

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/dashboard-dark.webp">
  <img src="./docs/screenshots/dashboard-light.webp" alt="The new tab with news, GitHub trending, quick links, WakaTime stats and a task list, filled with demo data">
</picture>

## What's on the page

| Widget      | What it shows                                                                       |
| ----------- | ----------------------------------------------------------------------------------- |
| News        | Hacker News, DEV and Lobsters merged into one feed, with a filter for each source   |
| Trending    | The most-starred GitHub repositories created in the last seven days                 |
| WakaTime    | Your last seven days of coding time, streak and languages, using your own API key   |
| Quick links | A grid of the sites you open most                                                   |
| Tasks       | A short to-do list with undo                                                        |

The header holds a clock, a search bar, and the local weather with air quality.

- **Search** goes to your browser's default engine. Bangs jump straight to a
  site: `gh`, `npm`, `mdn`, `so` and `yt` ship by default, and you can add your
  own. Press `/` to focus the bar.
- **Customize** lets you add, remove, drag and resize widgets. From the
  keyboard, arrow keys move the focused widget, Shift with an arrow resizes it,
  and Delete removes it. On windows narrower than 1024 px the widgets stack, and
  you can still add, remove and configure them.
- **Fast to open.** The page draws from saved data first, and a background task
  refreshes your feeds every 15 minutes.
- **Light and dark** follow your system.

## Settings

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshots/settings-dark.webp">
  <img src="./docs/screenshots/settings-light.webp" alt="The settings page open on the Widgets section">
</picture>

Open settings from the gear on the new tab or from the toolbar popup. You can
set a display name, choose widgets and news sources, edit bangs and quick links,
connect WakaTime, and export or import a backup.

## Install

### From a release

Download the zip for your browser from the
[latest release](https://github.com/anishshobithps/browser-extension/releases/latest).

**Chrome, Brave, Edge or another Chromium browser**

1. Download `browser-extension-<version>-chrome.zip` and unzip it into a folder
   you will keep. The browser loads the extension from that folder, so deleting
   it removes the extension.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Open a new tab.

To update, unzip the new release over the same folder and click the reload
button on the extension's card.

**Firefox**

1. Download `browser-extension-<version>-firefox.zip`. Keep it zipped.
2. Open `about:debugging`, choose **This Firefox**, then
   **Load Temporary Add-on**.
3. Pick the zip file and open a new tab.

Firefox removes temporary add-ons when it restarts, so repeat these steps after
each restart. The release build is not signed by Mozilla, which Firefox needs
before it will install an add-on for good. The
`browser-extension-<version>-sources.zip` file holds the source code that
Mozilla asks for when an add-on is submitted for signing.

### From source

You need [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io).

```bash
pnpm install
```

```bash
pnpm build
```

Then, in Chrome, Brave or another Chromium browser:

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose `.output/chrome-mv3`.
3. Open a new tab.

For Firefox, run `pnpm build:firefox`, open `about:debugging`, choose
**This Firefox**, then **Load Temporary Add-on**, and pick
`.output/firefox-mv2/manifest.json`. The Firefox build compiles but has not been
tested in the browser.

## Privacy and permissions

There is no account and no telemetry. Settings and tasks stay in the extension's
own storage. Backups never include your WakaTime key.

| Permission     | Why                                                  |
| -------------- | ---------------------------------------------------- |
| `storage`      | Save settings, tasks and cached feeds                |
| `alarms`       | Refresh feeds in the background                      |
| `search`       | Send searches to your default engine                 |
| `geolocation`  | Show the weather where you are                       |
| `lobste.rs`    | Optional, asked for when you use the Lobsters source |
| `wakatime.com` | Optional, asked for when you connect WakaTime        |

Requests go straight from your browser to each service:

| Data           | Services                                                                    |
| -------------- | --------------------------------------------------------------------------- |
| News           | `hn.algolia.com`, `dev.to`, `lobste.rs`                                     |
| Trending       | `api.github.com`                                                            |
| Coding stats   | `wakatime.com`, with your API key                                           |
| Weather        | `api.open-meteo.com`, `air-quality-api.open-meteo.com`, with your location  |
| City name      | `api.bigdatacloud.net`, with your location                                  |
| IP location    | `ipwho.is`, then `ipapi.co`, only if the browser can't give a location      |

## Develop

```bash
pnpm dev           # run in a separate browser profile with hot reload
pnpm dev:firefox   # the same for Firefox
pnpm build         # production build in .output/chrome-mv3
pnpm build:firefox # production build in .output/firefox-mv2
pnpm zip           # package the Chrome build
pnpm compile       # type-check
pnpm test          # unit tests
pnpm test:e2e      # build, then run browser tests against the extension
pnpm screenshots   # rebuild the screenshots above from demo data
pnpm wordmark      # rebuild the wordmark
```

`pnpm dev` opens Brave from its default macOS location. Change `webExt.binaries`
in `wxt.config.ts` if yours is elsewhere. The browser tests and screenshots need
Playwright's Chromium:

```bash
pnpm exec playwright install chromium
```

To publish a release, set `version` in `package.json`, commit, and push a tag
that matches it, such as `v1.0.0`. CI type-checks, runs the unit tests, builds
both browsers, and attaches the zips to a GitHub release only when every step
passes.

## How it fits together

| Path                          | What lives there                                         |
| ----------------------------- | -------------------------------------------------------- |
| `entrypoints/`                | New tab, popup, settings page and background worker      |
| `components/newtab/`          | The dashboard grid, header and widgets                   |
| `components/settings/`        | Settings sections and widget configuration forms         |
| `components/shared/`          | Small app components built on ui-sdk                     |
| `lib/widgets.tsx`             | The widget catalog: add a widget by adding an entry      |
| `lib/feeds.ts`                | Every remote feed, shared by widgets and background task |
| `lib/synced-store.ts`         | Extension storage with a local copy for the first paint  |
| `lib/color.ts`                | Accent colors generated in OKLCH                         |
| `assets/theme.css`            | Theme tokens for light and dark                          |
| `tests/`, `e2e/`              | Unit tests and browser tests                             |

Built with [WXT](https://wxt.dev), React 19, Tailwind CSS v4,
[ui-sdk](https://ui-sdk.dev),
[react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) and
[culori](https://culorijs.org). The wordmark is set in
[Bricolage Grotesque](https://github.com/ateliertriay/bricolage).
