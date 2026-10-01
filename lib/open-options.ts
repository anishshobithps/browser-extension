/** Read once by the options page on open (and on a cross-tab `storage`
 *  event, if it's already open) to jump straight to a section — e.g. the
 *  new-tab page's "Set API key" CTA opening Settings already on WakaTime,
 *  instead of dropping you on General and making you find it yourself. */
export const OPTIONS_SECTION_KEY = "newtab:options-goto:v1";

export function openOptions(section?: string): void {
  if (section) {
    try {
      localStorage.setItem(OPTIONS_SECTION_KEY, section);
    } catch {
      // best-effort — worst case Settings just opens on its default section
    }
  }

  const rt = (globalThis as unknown as {
    chrome?: {
      runtime?: {
        openOptionsPage?: () => void;
        getURL?: (path: string) => string;
      };
    };
  }).chrome?.runtime;

  if (rt?.openOptionsPage) {
    // Reuses an already-open options tab rather than opening a duplicate —
    // that existing tab picks up the section via the `storage` event fired
    // by the `setItem` above.
    rt.openOptionsPage();
  } else if (rt?.getURL) {
    window.open(rt.getURL("options.html"), "_blank");
  } else {
    window.open("/options.html", "_blank");
  }
}
