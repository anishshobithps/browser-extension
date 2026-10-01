export default defineBackground(() => {
  browser.runtime.onMessage.addListener(async (message: unknown) => {
    const msg = message as {
      type?: string;
      url?: string;
      headers?: Record<string, string>;
    };
    if (msg?.type !== "fetch-json" || typeof msg.url !== "string") return;
    try {
      const res = await fetch(msg.url, {
        headers: { Accept: "application/json", ...msg.headers },
      });
      if (!res.ok) {
        return { ok: false, error: `HTTP ${res.status}`, status: res.status };
      }
      return { ok: true, data: await res.json() };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });
});
