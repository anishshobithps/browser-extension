import { resolve } from 'node:path';
import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

const OPTIONAL_ORIGINS = ['https://wakatime.com/*', 'https://lobste.rs/*'];

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  // Pinned so this project's dev server never shares a port with another
  // project's Vite server on the same machine (WXT's own free-port check
  // only looks at the exact hostname:port pair, so it can pick a port a
  // different dev server already holds on a wildcard bind).
  dev: {
    server: { port: 34115, hostname: 'localhost' },
  },
  manifest: ({ browser, manifestVersion }) => ({
    name: "New Tab",
    permissions: ['geolocation', 'storage', 'alarms', 'search'],
    ...(manifestVersion === 3
      ? { optional_host_permissions: OPTIONAL_ORIGINS }
      : { optional_permissions: OPTIONAL_ORIGINS }),
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: { data_collection_permissions: { required: ['none'] } },
      },
    }),
  }),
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
