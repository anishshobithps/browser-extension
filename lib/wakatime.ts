import { fetchJson } from "./http";

export interface WakaSlice {
  name: string;
  seconds: number;
  percent: number;
}

export interface WakaDay {
  /** ISO `YYYY-MM-DD` as reported by WakaTime. */
  date: string;
  seconds: number;
  /** Single-letter weekday label for the chart axis. */
  label: string;
}

export interface WakatimeStats {
  totalText: string;
  totalSeconds: number;
  dailyAverageText: string;
  dailyAverageSeconds: number;
  languages: WakaSlice[];
  projects: WakaSlice[];
  editors: WakaSlice[];
  days: WakaDay[];
  bestDay: { date: string; seconds: number } | null;
  /** Consecutive days with tracked time, counting back from today. */
  streak: number;
  allTimeText: string | null;
}

export type Breakdown = "languages" | "projects" | "editors";

interface RawSlice {
  name: string;
  total_seconds: number;
  percent: number;
}

interface StatsResponse {
  data: {
    human_readable_total: string;
    human_readable_daily_average: string;
    total_seconds?: number;
    daily_average?: number;
    best_day?: { date: string; total_seconds: number } | null;
    languages?: RawSlice[];
    projects?: RawSlice[];
    editors?: RawSlice[];
  };
}

interface SummariesResponse {
  data: Array<{
    range: { date: string };
    grand_total: { total_seconds: number };
  }>;
}

interface AllTimeResponse {
  data: { text: string };
}

const API = "https://wakatime.com/api/v1/users/current";
const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

function slices(raw: RawSlice[] | undefined, limit: number): WakaSlice[] {
  return (raw ?? [])
    .filter((s) => s.total_seconds > 0)
    .slice(0, limit)
    .map((s) => ({ name: s.name, seconds: s.total_seconds, percent: s.percent }));
}

/** WakaTime dates are plain calendar days, parse as local to avoid TZ drift. */
function parseDay(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function toDays(raw: SummariesResponse["data"]): WakaDay[] {
  return raw.map((d) => ({
    date: d.range.date,
    seconds: d.grand_total.total_seconds,
    label: WEEKDAY[parseDay(d.range.date).getDay()],
  }));
}

/**
 * Counts back from the most recent day. Today being empty doesn't break a
 * streak, you may simply not have started coding yet.
 */
function streakOf(days: WakaDay[]): number {
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].seconds > 0) streak++;
    else if (i !== days.length - 1) break;
  }
  return streak;
}

export async function fetchWakatime(
  apiKey: string,
  signal?: AbortSignal,
): Promise<WakatimeStats> {
  const headers = { Authorization: `Basic ${btoa(apiKey)}` };
  const get = <T>(path: string) => fetchJson<T>(`${API}${path}`, { signal, headers });

  // Stats is the only required call; the extras enrich the widget when they
  // resolve but a slow or premium-gated endpoint shouldn't blank the whole card.
  const [stats, summaries, allTime] = await Promise.all([
    get<StatsResponse>("/stats/last_7_days"),
    get<SummariesResponse>("/summaries?range=last_7_days").catch(() => null),
    get<AllTimeResponse>("/all_time_since_today").catch(() => null),
  ]);

  const days = summaries ? toDays(summaries.data) : [];

  return {
    totalText: stats.data.human_readable_total,
    totalSeconds: stats.data.total_seconds ?? 0,
    dailyAverageText: stats.data.human_readable_daily_average,
    dailyAverageSeconds: stats.data.daily_average ?? 0,
    languages: slices(stats.data.languages, 8),
    projects: slices(stats.data.projects, 8),
    editors: slices(stats.data.editors, 8),
    days,
    bestDay: stats.data.best_day
      ? {
          date: stats.data.best_day.date,
          seconds: stats.data.best_day.total_seconds,
        }
      : null,
    streak: streakOf(days),
    allTimeText: allTime?.data.text ?? null,
  };
}

/** `4h 12m`, compact enough for chart labels and stat rows. */
export function shortDuration(seconds: number): string {
  if (seconds < 60) return "0m";
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function dayLabel(date: string): string {
  return parseDay(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
