/** A single daily target the user wants to hit, e.g. "Push-ups: 50 reps". */
export interface Target {
  id: string;
  name: string;
  /** Free-text unit label, e.g. "reps", "km", "min". */
  unit: string;
  dailyGoal: number;
  /** Index into the fixed categorical palette (0-7). Assigned at creation, never reassigned. */
  colorSlot: number;
  /** ISO date (yyyy-MM-dd) the target became active. Days before this don't count it. */
  createdAt: string;
  /** ISO date (yyyy-MM-dd) the target was archived, or null/undefined if still active. */
  archivedAt?: string | null;
}

/** One day's logged amounts, keyed by target id. */
export type DailyLog = Record<string, number>;

/** The full persisted shape of the app's data. */
export interface WorkoutData {
  version: 1;
  targets: Target[];
  /** Keyed by date string yyyy-MM-dd. */
  logs: Record<string, DailyLog>;
}

export function createEmptyData(): WorkoutData {
  return { version: 1, targets: [], logs: {} };
}

/** Per-target result for a single day. */
export interface TargetDayStat {
  target: Target;
  done: number;
  pct: number; // 0-100+, uncapped so overachievement is visible in raw form
  cappedPct: number; // 0-100, for progress bars / averaging
}

/** Aggregate result for a single day across all targets applicable that day. */
export interface DayStat {
  date: string;
  targets: TargetDayStat[];
  /** Average capped completion % across applicable targets, or null if none applied that day. */
  overallPct: number | null;
  complete: boolean;
}
