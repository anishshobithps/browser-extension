/**
 * Opens a genuine browser new tab rather than navigating to `newtab.html`.
 *
 * Linking straight to the page leaves `chrome-extension://<id>/newtab.html`
 * sitting in the address bar. Going through `tabs.create` with no URL makes the
 * browser open its own new tab, which our override fills, so the omnibox is
 * cleared and focused the way it is for any other new tab.
 */
export function openNewTab(): void {
  const tabs = (globalThis as unknown as {
    chrome?: { tabs?: { create?: (info: { active?: boolean }) => void } };
  }).chrome?.tabs;

  if (tabs?.create) {
    tabs.create({ active: true });
  } else {
    window.open("/newtab.html", "_blank", "noopener");
  }
}
