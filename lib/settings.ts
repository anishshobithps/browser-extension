import { DEFAULT_LAYOUT, type DashboardItem } from "./dashboard";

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

export interface Settings {
  bangs: Bang[];
  quickLinks: QuickLink[];
  wakatimeApiKey: string;
  /** Shown in the greeting. Empty means no name, greet without one. */
  displayName: string;
  /** Placed widgets + their grid geometry. */
  dashboard: DashboardItem[];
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
};

/** Structural check, keeps a malformed or stale stored layout from crashing
 *  the grid. Unknown widget types are tolerated here and filtered at render. */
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

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      bangs: Array.isArray(parsed.bangs) ? parsed.bangs : DEFAULT_BANGS,
      quickLinks: Array.isArray(parsed.quickLinks)
        ? parsed.quickLinks
        : DEFAULT_QUICK_LINKS,
      wakatimeApiKey:
        typeof parsed.wakatimeApiKey === "string" ? parsed.wakatimeApiKey : "",
      displayName:
        typeof parsed.displayName === "string" ? parsed.displayName : "",
      dashboard: isDashboard(parsed.dashboard)
        ? parsed.dashboard
        : DEFAULT_LAYOUT,
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(next: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT));
}
