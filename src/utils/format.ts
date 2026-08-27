/** Sensible +/- step size for a stepper button, scaled to the target's goal. */
export function stepFor(goal: number): number {
  if (!Number.isFinite(goal) || goal <= 0) return 1;
  if (goal <= 2) return 0.1;
  if (goal <= 10) return 0.5;
  if (goal <= 30) return 1;
  if (goal <= 100) return 5;
  return 10;
}

/** Trim floating point noise (0.1 + 0.2 style) and drop trailing zeros. */
export function formatAmount(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return rounded.toString();
}

export function formatPct(n: number): string {
  return `${Math.round(n)}%`;
}

export function compactNumber(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return formatAmount(n);
}
