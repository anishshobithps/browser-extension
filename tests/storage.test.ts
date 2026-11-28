import { describe, expect, it } from "vitest";
import { storage } from "#imports";

const SETTINGS = "newtab:settings:v1";

const saved = () => storage.getItem<Record<string, unknown>>(`local:${SETTINGS}`);

describe("parseSettings", () => {
  it("falls back field by field", async () => {
    const { DEFAULTS, parseSettings } = await import("@/lib/settings");
    const settings = parseSettings({
      displayName: "Ada",
      bangs: [{ prefix: 1 }],
      dashboard: "broken",
    });
    expect(settings.displayName).toBe("Ada");
    expect(settings.bangs).toEqual(DEFAULTS.bangs);
    expect(settings.dashboard).toEqual(DEFAULTS.dashboard);
  });

  it("drops unknown fields", async () => {
    const { parseSettings } = await import("@/lib/settings");
    expect(parseSettings({ wakatimeApiKey: "waka_x" })).not.toHaveProperty("wakatimeApiKey");
  });
});

describe("synced store", () => {
  it("moves settings saved in localStorage into extension storage", async () => {
    localStorage.setItem(SETTINGS, JSON.stringify({ displayName: "Ada" }));
    const { settingsStore } = await import("@/lib/settings");
    await settingsStore.hydrate();
    expect((await saved())?.displayName).toBe("Ada");
  });

  it("seeds from the newest local value, not the first one read", async () => {
    const { settingsStore } = await import("@/lib/settings");
    settingsStore.get();
    localStorage.setItem(SETTINGS, JSON.stringify({ displayName: "Later" }));
    await settingsStore.hydrate();
    expect((await saved())?.displayName).toBe("Later");
    expect(settingsStore.get().displayName).toBe("Later");
  });

  it("prefers extension storage over the local mirror", async () => {
    localStorage.setItem(SETTINGS, JSON.stringify({ displayName: "Old" }));
    await storage.setItem(`local:${SETTINGS}`, { displayName: "New" });
    const { settingsStore } = await import("@/lib/settings");
    expect(settingsStore.get().displayName).toBe("Old");
    await settingsStore.hydrate();
    expect(settingsStore.get().displayName).toBe("New");
  });

  it("keeps a change made while hydrating", async () => {
    await storage.setItem(`local:${SETTINGS}`, { displayName: "Stored" });
    const { settingsStore } = await import("@/lib/settings");
    const hydrating = settingsStore.hydrate();
    await settingsStore.set({ ...settingsStore.get(), displayName: "Typed" });
    await hydrating;
    expect(settingsStore.get().displayName).toBe("Typed");
  });

  it("does not create storage entries on a fresh install", async () => {
    const { settingsStore } = await import("@/lib/settings");
    await settingsStore.hydrate();
    expect(await saved()).toBeNull();
    expect(localStorage.getItem(SETTINGS)).toBeNull();
  });

  it("migrates a news filter stored as plain text", async () => {
    localStorage.setItem("newtab:news-filter:v1", "devto");
    const { newsFilterStore } = await import("@/lib/news-filter");
    expect(newsFilterStore.get()).toBe("devto");
  });

  it("never mirrors the API key into localStorage", async () => {
    const { wakatimeKeyStore } = await import("@/lib/wakatime-key");
    await wakatimeKeyStore.set("waka_secret");
    expect(localStorage.getItem("newtab:wakatime-key")).toBeNull();
    expect(await storage.getItem("local:newtab:wakatime-key")).toBe("waka_secret");
  });
});

describe("legacy API key", () => {
  it("leaves localStorage for extension storage", async () => {
    localStorage.setItem(
      SETTINGS,
      JSON.stringify({ displayName: "Ada", wakatimeApiKey: "waka_secret" }),
    );
    const { moveLegacyApiKey } = await import("@/lib/legacy");
    await moveLegacyApiKey();
    expect(await storage.getItem("local:newtab:wakatime-key")).toBe("waka_secret");
    expect(localStorage.getItem(SETTINGS)).toBe(JSON.stringify({ displayName: "Ada" }));
  });
});

describe("backup", () => {
  it("round-trips settings and tasks without secrets", async () => {
    const { parseBackup, serializeBackup } = await import("@/lib/backup");
    const { DEFAULTS } = await import("@/lib/settings");
    const backup = {
      settings: { ...DEFAULTS, displayName: "Ada" },
      todos: [{ id: "1", text: "Ship", done: false }],
    };
    const text = serializeBackup(backup);
    expect(text.toLowerCase()).not.toContain("apikey");
    expect(parseBackup(text).todos).toEqual(backup.todos);
    expect(parseBackup(text).settings.displayName).toBe("Ada");
  });

  it("rejects other files", async () => {
    const { parseBackup } = await import("@/lib/backup");
    expect(() => parseBackup("{}")).toThrow("Not a New Tab backup file.");
    expect(() => parseBackup("nope")).toThrow();
  });
});
