import { DEFAULT_LAYOUT, type DashboardItem } from "./dashboard";
import type { PlatformId } from "./platforms";
import { SOURCE_IDS, type SourceId } from "./news";

export interface Bang {
  prefix: string;
  label: string;
  url: string;
}

export interface QuickLink {
  id: string;
  label: string;
  url: string;
}

/** One configured social/developer identity. Order is display order — the
 *  status line and popup both render profiles in this array's order. */
export interface Profile {
  id: string;
  platform: PlatformId;
  handle: string;
  enabled: boolean;
}

export interface Settings {
  bangs: Bang[];
  quickLinks: QuickLink[];
  wakatimeApiKey: string;
  /** Shown in the greeting. Empty means no name, greet without one. */
  displayName: string;
  /** Placed widgets + their grid geometry. */
  dashboard: DashboardItem[];
  /** Configured social/developer identities, in display order. */
  profiles: Profile[];
  /** Which news sources the News widget fetches and shows. */
  newsSources: SourceId[];
}

export const DEFAULT_BANGS: Bang[] = [
  { prefix: "gh", label: "GitHub", url: "https://github.com/search?q=%s&type=repositories" },
  { prefix: "npm", label: "npm", url: "https://www.npmjs.com/search?q=%s" },
  { prefix: "mdn", label: "MDN", url: "https://developer.mozilla.org/en-US/search?q=%s" },
  { prefix: "so", label: "Stack Overflow", url: "https://stackoverflow.com/search?q=%s" },
  { prefix: "yt", label: "YouTube", url: "https://www.youtube.com/results?search_query=%s" },
];

export const DEFAULT_QUICK_LINKS: QuickLink[] = [
  { id: "github", label: "GitHub", url: "https://github.com" },
  { id: "gmail", label: "Gmail", url: "https://mail.google.com" },
  { id: "claude", label: "Claude", url: "https://claude.ai" },
  { id: "gemini", label: "Gemini", url: "https://gemini.google.com" },
  { id: "vercel", label: "Vercel", url: "https://vercel.com/dashboard" },
  { id: "npm", label: "npm", url: "https://npmjs.com" },
  { id: "mdn", label: "MDN", url: "https://developer.mozilla.org" },
  { id: "stack", label: "Stack Overflow", url: "https://stackoverflow.com" },
  { id: "notion", label: "Notion", url: "https://notion.so" },
  { id: "cloudflare", label: "Cloudflare", url: "https://dash.cloudflare.com" },
  { id: "youtube", label: "YouTube", url: "https://youtube.com" },
  { id: "x", label: "X", url: "https://x.com" },
];

const KEY = "newtab:settings:v1";
export const SETTINGS_EVENT = "newtab:settings-changed";

const DEFAULTS: Settings = {
  bangs: DEFAULT_BANGS,
  quickLinks: DEFAULT_QUICK_LINKS,
  wakatimeApiKey: "",
  displayName: "",
  dashboard: DEFAULT_LAYOUT,
  profiles: [],
  newsSources: SOURCE_IDS,
};

function isDashboard(value: unknown): value is DashboardItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (it) =>
        it &&
        typeof it.i === "string" &&
        ["x", "y", "w", "h"].every((k) => typeof it[k] === "number"),
    )
  );
}

/**
 * Deliberately doesn't check `isPlatformId` here: a profile whose platform
 * was later removed from the registry should still show up (with a neutral
 * fallback icon, handled where it renders) and stay removable, not silently
 * wipe every other saved profile because one no longer matches.
 */
function isProfiles(value: unknown): value is Profile[] {
  return (
    Array.isArray(value) &&
    value.every(
      (it) =>
        it &&
        typeof it.id === "string" &&
        typeof it.platform === "string" &&
        typeof it.handle === "string" &&
        typeof it.enabled === "boolean",
    )
  );
}

function isSourceIdList(value: unknown): value is SourceId[] {
  return Array.isArray(value) && value.every((v) => SOURCE_IDS.includes(v));
}

/**
 * One loose-but-typed check per field, each falling back to that field's own
 * default on a missing or malformed value — a stale or hand-edited stored
 * settings object never crashes the dashboard, it just quietly drops the one
 * field that doesn't parse. Adding a setting is one field on `Settings` +
 * `DEFAULTS` and one line here.
 */
const VALIDATORS: { [K in keyof Settings]: (value: unknown) => Settings[K] | undefined } = {
  bangs: (v) => (Array.isArray(v) ? (v as Bang[]) : undefined),
  quickLinks: (v) => (Array.isArray(v) ? (v as QuickLink[]) : undefined),
  wakatimeApiKey: (v) => (typeof v === "string" ? v : undefined),
  displayName: (v) => (typeof v === "string" ? v : undefined),
  dashboard: (v) => (isDashboard(v) ? v : undefined),
  profiles: (v) => (isProfiles(v) ? v : undefined),
  newsSources: (v) => (isSourceIdList(v) ? v : undefined),
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    const next = { ...DEFAULTS };
    for (const key of Object.keys(VALIDATORS) as (keyof Settings)[]) {
      const value = VALIDATORS[key](parsed[key]);
      if (value !== undefined) Object.assign(next, { [key]: value });
    }
    return next;
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(next: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT));
}
