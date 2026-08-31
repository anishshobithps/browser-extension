export function openOptions(): void {
  const rt = (globalThis as unknown as {
    chrome?: {
      runtime?: {
        openOptionsPage?: () => void;
        getURL?: (path: string) => string;
      };
    };
  }).chrome?.runtime;

  if (rt?.openOptionsPage) {
    rt.openOptionsPage();
  } else if (rt?.getURL) {
    window.open(rt.getURL("options.html"), "_blank");
  } else {
    window.open("/options.html", "_blank");
  }
}
