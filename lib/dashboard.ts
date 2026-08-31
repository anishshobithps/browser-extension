/**
 * Dashboard layout model. Kept free of component/settings imports so it can be
 * the shared, cycle-safe source of truth for grid geometry (settings.ts pulls
 * `DEFAULT_LAYOUT` from here, and the widget registry references these sizes).
 */

/** One placed widget. `i` is the widget type, a single instance per type. */
export interface DashboardItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export const DASHBOARD_COLS = 12;
export const DASHBOARD_ROW_HEIGHT = 40;
export const DASHBOARD_MARGIN: [number, number] = [12, 12];

/** Default arrangement, mirrors the original fixed layout (news rail on the
 *  left, a coding column, and a trending/tasks column). */
export const DEFAULT_LAYOUT: DashboardItem[] = [
  { i: "news", x: 0, y: 0, w: 4, h: 16, minW: 3, minH: 6 },
  { i: "wakatime", x: 4, y: 0, w: 3, h: 7, minW: 3, minH: 5 },
  { i: "quicklinks", x: 4, y: 7, w: 3, h: 9, minW: 3, minH: 4 },
  { i: "github", x: 7, y: 0, w: 5, h: 9, minW: 3, minH: 5 },
  { i: "todo", x: 7, y: 9, w: 5, h: 7, minW: 3, minH: 4 },
];

export function hasWidget(layout: DashboardItem[], type: string): boolean {
  return layout.some((it) => it.i === type);
}

export function removeWidget(
  layout: DashboardItem[],
  type: string,
): DashboardItem[] {
  return layout.filter((it) => it.i !== type);
}

/** First empty row below everything currently placed, where a new widget lands. */
export function nextRow(layout: DashboardItem[]): number {
  return layout.reduce((max, it) => Math.max(max, it.y + it.h), 0);
}

export function addWidget(
  layout: DashboardItem[],
  type: string,
  size: { w: number; h: number; minW: number; minH: number },
): DashboardItem[] {
  if (hasWidget(layout, type)) return layout;
  return [...layout, { i: type, x: 0, y: nextRow(layout), ...size }];
}

/** Whether two layouts are positionally identical, guards redundant saves. */
export function sameLayout(a: DashboardItem[], b: DashboardItem[]): boolean {
  if (a.length !== b.length) return false;
  const key = (it: DashboardItem) => `${it.i}:${it.x},${it.y},${it.w},${it.h}`;
  const bKeys = new Set(b.map(key));
  return a.every((it) => bKeys.has(key(it)));
}
