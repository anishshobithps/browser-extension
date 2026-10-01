import {
  cloneLayout,
  correctBounds,
  getAllCollisions,
  getLayoutItem,
  moveElement,
  moveElementAwayFromCollision,
  verticalCompactor,
} from "react-grid-layout/core";

/**
 * Dashboard layout model. Kept free of component/settings imports so it can be
 * the shared, cycle-safe source of truth for grid geometry (settings.ts pulls
 * `DEFAULT_LAYOUT` from here, and the widget registry references these sizes).
 */

/** One placed widget. `i` is the widget type, a single instance per type.
 *  Size limits (minW/minH/maxW/maxH) are not stored here — they come from
 *  the widget registry at render time, so tightening a widget's minimum
 *  size later doesn't leave stale, now-invalid numbers in saved layouts. */
export interface DashboardItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SizeLimits {
  minW: number;
  minH: number;
  maxW?: number;
  maxH?: number;
}

export const DASHBOARD_COLS = 12;
export const DASHBOARD_ROW_HEIGHT = 40;
export const DASHBOARD_MARGIN: [number, number] = [12, 12];

/** Default arrangement: News leads at half the grid, Trending balances it,
 *  and the three compact utilities stack in the remaining column. Sized to
 *  fit a 1440×900 display without scrolling. */
export const DEFAULT_LAYOUT: DashboardItem[] = [
  { i: "news", x: 0, y: 0, w: 6, h: 15 },
  { i: "github", x: 6, y: 0, w: 3, h: 15 },
  { i: "quicklinks", x: 9, y: 0, w: 3, h: 5 },
  { i: "wakatime", x: 9, y: 5, w: 3, h: 5 },
  { i: "todo", x: 9, y: 10, w: 3, h: 5 },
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
  size: { w: number; h: number },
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

/** Reading order: top row to bottom, left to right within a row. Used so the
 *  DOM order (and therefore tab order and screen-reader order) matches the
 *  visual grid instead of the arbitrary order widgets were added in. */
export function orderByPosition<T extends { x: number; y: number }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => a.y - b.y || a.x - b.x);
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

/** Move a widget one grid cell at a time (keyboard arrow-key equivalent of a
 *  drag). Clamped to the grid's bounds; other widgets compact around it
 *  exactly as they would during a pointer drag. Returns the same layout,
 *  unchanged, if `id` isn't placed or the move is a no-op. */
export function nudge(
  layout: DashboardItem[],
  id: string,
  dx: number,
  dy: number,
): DashboardItem[] {
  const current = getLayoutItem(layout, id);
  if (!current) return layout;

  const nextX = clamp(current.x + dx, 0, DASHBOARD_COLS - current.w);
  const nextY = Math.max(0, current.y + dy);
  if (nextX === current.x && nextY === current.y) return layout;

  const next = cloneLayout(layout);
  const item = getLayoutItem(next, id)!;
  moveElement(next, item, nextX, nextY, true, false, "vertical", DASHBOARD_COLS);
  const compacted = verticalCompactor.compact(next, DASHBOARD_COLS);
  return correctBounds([...compacted], { cols: DASHBOARD_COLS });
}

/** Resize a widget one grid cell at a time (keyboard Shift+arrow-key
 *  equivalent of dragging the resize handle), clamped to `limits` and to the
 *  grid's column count. Widgets it now overlaps are pushed aside the same
 *  way a pointer resize would push them, then the layout is recompacted. */
export function resizeItem(
  layout: DashboardItem[],
  id: string,
  dw: number,
  dh: number,
  limits: SizeLimits,
): DashboardItem[] {
  const current = getLayoutItem(layout, id);
  if (!current) return layout;

  const maxW = Math.min(limits.maxW ?? DASHBOARD_COLS, DASHBOARD_COLS - current.x);
  const nextW = clamp(current.w + dw, limits.minW, maxW);
  const nextH = clamp(current.h + dh, limits.minH, limits.maxH ?? Infinity);
  if (nextW === current.w && nextH === current.h) return layout;

  const next = cloneLayout(layout);
  const item = getLayoutItem(next, id)!;
  item.w = nextW;
  item.h = nextH;

  for (const collision of getAllCollisions(next, item)) {
    if (collision.i === id) continue;
    moveElementAwayFromCollision(next, item, collision, true, "vertical", DASHBOARD_COLS);
  }
  const compacted = verticalCompactor.compact(next, DASHBOARD_COLS);
  return correctBounds([...compacted], { cols: DASHBOARD_COLS });
}
