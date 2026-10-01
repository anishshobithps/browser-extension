import { resolve } from 'node:path';
import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  // Pinned so this project's dev server never shares a port with another
  // project's Vite server on the same machine (WXT's own free-port check
  // only looks at the exact hostname:port pair, so it can pick a port a
  // different dev server already holds on a wildcard bind).
  dev: {
    server: { port: 34115, hostname: 'localhost' },
  },
  manifest: {
    name: "New Tab",
    // Precise weather/AQI location (falls back to IP if denied).
    permissions: ['geolocation'],
    // Granted so the new-tab page can fetch these APIs cross-origin without
    // being blocked by CORS (a few of them don't send permissive headers).
    host_permissions: [
      'https://hacker-news.firebaseio.com/*',
      'https://dev.to/*',
      'https://lobste.rs/*',
      'https://api.github.com/*',
      'https://api.open-meteo.com/*',
      'https://air-quality-api.open-meteo.com/*',
      'https://api.bigdatacloud.net/*',
      'https://wakatime.com/*',
      'https://ipwho.is/*',
      'https://ipapi.co/*',
    ],
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  // `webExt` (formerly the deprecated `runner`) controls the browser `pnpm dev`
  // launches. It runs Brave against a dedicated, throwaway profile under `.wxt/`
  // (gitignored) via its own `--user-data-dir`, so dev launches a separate
  // instance and can never load the extension into your real Brave profile.
  webExt: {
    disabled: false,
    binaries: {
      chrome: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    },
    chromiumProfile: resolve('.wxt/chrome-profile'),
    keepProfileChanges: true,
  },
});
