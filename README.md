<div align="center">
    <img src="./public/icon/128.png" alt="Logo" />
    <br />
    <h1>A customizable new-tab dashboard.</h1>
</div>

![Screenshot of the new tab page](./public/banner.png)

A browser extension that replaces your new-tab page with a widget dashboard you
arrange yourself: tech news (Hacker News, DEV, Lobsters), GitHub trending,
WakaTime coding stats, quick links, and a task list, plus live weather in the
header. Open a new tab, click Customize, then drag, resize, add, and remove
widgets. Your layout saves to the browser.

Built with [WXT](https://wxt.dev), React 19, Tailwind v4, and shadcn. Accent
colors are generated in OKLCH with [culori](https://culorijs.org) instead of
hardcoded hex, so they hold up in light and dark. Nothing personal is baked in,
so anyone can run their own copy.

## Develop

```bash
pnpm dev        # launches the browser with the extension loaded and HMR
pnpm build      # production build in .output/chrome-mv3
pnpm compile    # type-check
```

## Load the built extension manually

1. `pnpm build`
2. Open `chrome://extensions` and turn on **Developer mode**
3. Click **Load unpacked** and select `.output/chrome-mv3`
4. Open a new tab

## Layout

- `entrypoints/newtab/`: the new-tab page (`App.tsx`)
- `components/newtab/dashboard.tsx`: the drag-and-resize widget grid
- `lib/widgets.tsx`: the widget catalog (add a widget by adding an entry)
- `lib/color.ts`: OKLCH color generation with culori
- `lib/settings.ts`: user settings (display name, dashboard layout, links, bangs)
- `assets/theme.css`: OKLCH tokens and the Tailwind theme (light and dark)
- `components.json`: shadcn config. Add components with
  `pnpm dlx shadcn@latest add <name>` (they drop into `components/ui`)
