/**
 * Color tokens, straight from the dataviz skill's validated reference palette
 * (references/palette.md). Categorical hues are assigned in fixed order and
 * never cycled or reassigned; the sequential ramp encodes daily completion %.
 */

export const CATEGORICAL_LIGHT = [
  '#2a78d6', // 1 blue
  '#eb6834', // 2 orange
  '#1baf7a', // 3 aqua
  '#eda100', // 4 yellow
  '#e87ba4', // 5 magenta
  '#008300', // 6 green
  '#4a3aa7', // 7 violet
  '#e34948', // 8 red
] as const;

export const CATEGORICAL_DARK = [
  '#3987e5',
  '#d95926',
  '#199e70',
  '#c98500',
  '#d55181',
  '#008300',
  '#9085e9',
  '#e66767',
] as const;

export const CATEGORICAL_NAMES = ['blue', 'orange', 'aqua', 'yellow', 'magenta', 'green', 'violet', 'red'];

export function categoricalColor(slot: number, isDark: boolean): string {
  const idx = ((slot % 8) + 8) % 8;
  return (isDark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT)[idx];
}

/** Status palette - fixed, never themed, never reused for series identity. */
export const STATUS = {
  good: '#0ca30c',
  warning: '#fab219',
  serious: '#ec835a',
  critical: '#d03b3b',
};

/**
 * Sequential blue heatmap buckets for a completion percentage.
 * Light mode: near-zero recedes toward the light surface, 100% is boldest/darkest.
 * Dark mode: near-zero recedes toward the dark surface (darkest steps), 100% pops
 * brightest - the intensity direction is inverted, not the meaning.
 */
const HEAT_LIGHT = ['#cde2fb', '#9ec5f4', '#6da7ec', '#2a78d6', '#1c5cab', '#0d366b'];
const HEAT_LIGHT_TEXT = ['dark', 'dark', 'dark', 'light', 'light', 'light'] as const;

const HEAT_DARK = ['#0d366b', '#184f95', '#256abf', '#3987e5', '#6da7ec', '#86b6ef'];
const HEAT_DARK_TEXT = ['light', 'light', 'light', 'light', 'dark', 'dark'] as const;

export type HeatBucket = { bg: string; fg: 'light' | 'dark'; index: number };

/** pct: 0-100+ (values over 100 are clamped into the top bucket). Returns null bucket index -1 for "no data". */
export function heatBucketForPct(pct: number): number {
  if (pct <= 0) return 0;
  if (pct < 25) return 1;
  if (pct < 50) return 2;
  if (pct < 75) return 3;
  if (pct < 100) return 4;
  return 5;
}

export function heatColor(pct: number, isDark: boolean): HeatBucket {
  const idx = heatBucketForPct(pct);
  const bg = (isDark ? HEAT_DARK : HEAT_LIGHT)[idx];
  const fg = (isDark ? HEAT_DARK_TEXT : HEAT_LIGHT_TEXT)[idx];
  return { bg, fg, index: idx };
}

export const HEAT_SCALE_LABELS = ['0%', '<25%', '<50%', '<75%', '<100%', '100%+'];
export function heatScaleSwatches(isDark: boolean): string[] {
  return isDark ? [...HEAT_DARK] : [...HEAT_LIGHT];
}
