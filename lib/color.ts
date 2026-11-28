import { clampChroma, formatCss, modeOklch, modeRgb, useMode as registerMode } from "culori/fn";

registerMode(modeRgb);
registerMode(modeOklch);

/**
 * Every generated accent in the app comes from here. Colors are built in OKLCH
 * (perceptually uniform lightness/chroma) with culori, so a single lightness +
 * chroma pair reads consistently across hues, no hand-picked hex per language
 * or per chart series. Output is a CSS `oklch(...)` string.
 */

export type ThemeMode = "light" | "dark";

/**
 * Lightness/chroma tuned per theme so accents stay legible on the widget
 * surface: a touch darker on the near-white light background, a touch lighter
 * and less saturated on the near-black dark one.
 */
const TONE: Record<ThemeMode, { l: number; c: number }> = {
  light: { l: 0.62, c: 0.15 },
  dark: { l: 0.72, c: 0.145 },
};

/**
 * Build a displayable OKLCH string. `clampChroma` pulls the color back inside
 * the sRGB gamut so we never hand the browser an out-of-range oklch(), hues
 * stay stable instead of getting silently desaturated at render time.
 */
function oklch(l: number, c: number, h: number): string {
  return formatCss(clampChroma({ mode: "oklch", l, c, h: ((h % 360) + 360) % 360 }, "oklch"));
}

/** Deterministic 32-bit FNV-1a hash of a string → a stable hue in [0, 360). */
function hueFromLabel(label: string): number {
  let hash = 2166136261;
  for (let i = 0; i < label.length; i++) {
    hash ^= label.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 360;
}

/**
 * A stable color for any label, the same string always maps to the same hue.
 * Used for things with an open-ended set of categories (programming languages,
 * project names) where a fixed lookup table would need constant maintenance.
 */
export function colorForLabel(label: string, mode: ThemeMode): string {
  const { l, c } = TONE[mode];
  return oklch(l, c, hueFromLabel(label));
}

/**
 * `n` visually distinct colors, evenly spaced around the hue wheel. For ordered
 * categorical series (a WakaTime breakdown) where position, not identity, picks
 * the color. Starts near indigo and walks the wheel from there.
 */
export function categoricalPalette(n: number, mode: ThemeMode): string[] {
  const count = Math.max(n, 1);
  const { l, c } = TONE[mode];
  const START = 265;
  return Array.from({ length: count }, (_, i) => oklch(l, c, START + (360 / count) * i));
}

/**
 * US AQI category → { label, color }. The band thresholds and names are fixed,
 * but the swatch is generated on a green→red OKLCH ramp (with purple/maroon for
 * the worst bands, mirroring the EPA scale) rather than stored as hex.
 */
interface AqiBandSpec {
  max: number;
  label: string;
  h: number;
  /** Overrides for bands that need to read darker/more saturated. */
  l?: number;
  c?: number;
}

const AQI_BANDS: AqiBandSpec[] = [
  { max: 50, label: "Good", h: 150 },
  { max: 100, label: "Moderate", h: 100, l: 0.78, c: 0.14 },
  { max: 150, label: "Sensitive", h: 65 },
  { max: 200, label: "Unhealthy", h: 27 },
  { max: 300, label: "Very bad", h: 320 },
  { max: Infinity, label: "Hazardous", h: 18, l: 0.5, c: 0.16 },
];

export interface AqiBand {
  label: string;
  color: string;
}

export function aqiBand(aqi: number | undefined, mode: ThemeMode): AqiBand {
  if (aqi == null) return { label: "—", color: "var(--muted-foreground)" };
  const band = AQI_BANDS.find((b) => aqi <= b.max) ?? AQI_BANDS[AQI_BANDS.length - 1];
  const base = TONE[mode];
  return { label: band.label, color: oklch(band.l ?? base.l, band.c ?? base.c, band.h) };
}
