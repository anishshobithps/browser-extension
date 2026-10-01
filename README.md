<div align="center">
    <img src="./public/icon/128.png" alt="Logo" />
    <br />
    <h1>A customizable new-tab dashboard.</h1>
</div>

![Screenshot of the new tab page](./public/banner.png)

A browser extension that replaces your new-tab page with a widget dashboard you
arrange yourself: tech news (Hacker News, DEV, Lobsters), GitHub trending,
WakaTime coding stats, quick links, and a task list. Open a new tab, click
Customize, then drag, resize, add, and remove widgets — your layout saves to
the browser.

The header has a search bar with bang shortcuts (`gh`, `npm`, `mdn`, `so`,
`yt`, all configurable), live weather, and a row of your social/developer
profile links. The toolbar popup gives one-click access to a new tab and to
Settings, a full options page (General, Widgets, Search Bangs, Quick Links,
WakaTime, About) for configuring everything above without opening a new tab.

Built with [WXT](https://wxt.dev), React 19, Tailwind v4, and shadcn. The
dashboard grid runs on react-grid-layout v2. Accent colors are generated in
OKLCH with [culori](https://culorijs.org) instead of hardcoded hex, so they
hold up in light and dark. Nothing personal is baked in, so anyone can run
their own copy.

## Develop

```bash
pnpm dev           # launches the browser with the extension loaded and HMR
pnpm dev:firefox   # same, targeting Firefox
pnpm build         # production build in .output/chrome-mv3
pnpm build:firefox # production build in .output/firefox-mv2
pnpm zip           # zip the Chrome build for distribution
pnpm compile       # type-check
```

## Load the built extension manually

1. `pnpm build`
2. Open `chrome://extensions` and turn on **Developer mode**
3. Click **Load unpacked** and select `.output/chrome-mv3`
4. Open a new tab

## Layout

- `entrypoints/newtab/`: the new-tab page (`App.tsx`)
- `entrypoints/popup/`: the toolbar popup (new tab / settings shortcuts)
- `entrypoints/options/`: the settings page, organized into sections under
  `components/settings/`
- `components/newtab/dashboard.tsx`: the drag-and-resize widget grid
- `components/newtab/search-bar.tsx`: the search bar and bang resolver
- `components/newtab/profile-links.tsx`: social/developer profile links
- `components/newtab/header-weather.tsx`: live weather in the top bar
- `lib/widgets.tsx`: the widget catalog (add a widget by adding an entry)
- `lib/platforms.tsx`: the social/developer platform catalog for profiles
- `lib/color.ts`: OKLCH color generation with culori
- `lib/settings.ts`: user settings (display name, dashboard layout, links,
  bangs, profiles, news sources, WakaTime key)
- `assets/theme.css`: OKLCH tokens and the Tailwind theme (light and dark)
- `components.json`: shadcn config. Add components with
  `pnpm dlx shadcn@latest add <name>` (they drop into `components/ui`)
