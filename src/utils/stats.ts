import type { DayStat, Target, TargetDayStat, WorkoutData } from '../types';
import { addDaysKey, lastNDateKeys, todayKey } from './date';

/** A target counts for a given day only if it existed (and wasn't yet archived) on that day. */
export function isTargetApplicable(target: Target, dateKey: string): boolean {
  if (target.createdAt > dateKey) return false;
  if (target.archivedAt && target.archivedAt <= dateKey) return false;
  return true;
}

export function applicableTargets(data: WorkoutData, dateKey: string): Target[] {
  return data.targets.filter((t) => isTargetApplicable(t, dateKey));
}

export function activeTargets(data: WorkoutData): Target[] {
  return data.targets.filter((t) => !t.archivedAt);
}

export function getDayStat(data: WorkoutData, dateKey: string): DayStat {
  const targets = applicableTargets(data, dateKey);
  const log = data.logs[dateKey] ?? {};

  const targetStats: TargetDayStat[] = targets.map((target) => {
    const done = log[target.id] ?? 0;
    const pct = target.dailyGoal > 0 ? (done / target.dailyGoal) * 100 : 0;
    return { target, done, pct, cappedPct: Math.min(100, Math.max(0, pct)) };
  });

  const overallPct =
    targetStats.length === 0
      ? null
      : targetStats.reduce((sum, t) => sum + t.cappedPct, 0) / targetStats.length;

  return {
    date: dateKey,
    targets: targetStats,
    overallPct,
    complete: overallPct !== null && overallPct >= 100,
  };
}

export interface Streaks {
  current: number;
  longest: number;
}

/**
 * Current streak counts consecutive complete days ending today; if today isn't
 * complete yet (still in progress), it doesn't zero the streak - counting
 * simply starts from yesterday instead. Longest streak scans back to the
 * earliest date any target existed or was logged.
 */
export function getStreaks(data: WorkoutData, refKey: string = todayKey()): Streaks {
  const todayStat = getDayStat(data, refKey);
  let current = 0;
  let cursor = todayStat.complete ? refKey : addDaysKey(refKey, -1);

  // Guard against runaway loops on very old data by capping the lookback.
  for (let i = 0; i < 3660; i++) {
    const stat = getDayStat(data, cursor);
    if (stat.overallPct === null) break; // no targets existed yet this far back
    if (!stat.complete) break;
    current += 1;
    cursor = addDaysKey(cursor, -1);
  }

  const earliest = earliestRelevantDateKey(data);
  let longest = 0;
  if (earliest) {
    let run = 0;
    let day = earliest;
    while (day <= refKey) {
      const stat = getDayStat(data, day);
      if (stat.complete) {
        run += 1;
        longest = Math.max(longest, run);
      } else {
        run = 0;
      }
      day = addDaysKey(day, 1);
    }
  }

  return { current, longest: Math.max(longest, current) };
}

export function earliestRelevantDateKey(data: WorkoutData): string | null {
  const candidates: string[] = [];
  for (const t of data.targets) candidates.push(t.createdAt);
  for (const key of Object.keys(data.logs)) candidates.push(key);
  if (candidates.length === 0) return null;
  return candidates.reduce((min, k) => (k < min ? k : min));
}

export interface TrendPoint {
  date: string;
  pct: number | null;
}

export interface RangeSummary {
  days: number;
  daysApplicable: number;
  daysComplete: number;
  completionRate: number | null; // 0-100
  avgPct: number | null;
  trend: TrendPoint[];
}

export function getRangeSummary(data: WorkoutData, days: number, endKey: string = todayKey()): RangeSummary {
  const keys = lastNDateKeys(endKey, days);
  const trend: TrendPoint[] = [];
  let daysApplicable = 0;
  let daysComplete = 0;
  let pctSum = 0;

  for (const key of keys) {
    const stat = getDayStat(data, key);
    trend.push({ date: key, pct: stat.overallPct });
    if (stat.overallPct !== null) {
      daysApplicable += 1;
      pctSum += stat.overallPct;
      if (stat.complete) daysComplete += 1;
    }
  }

  return {
    days,
    daysApplicable,
    daysComplete,
    completionRate: daysApplicable > 0 ? (daysComplete / daysApplicable) * 100 : null,
    avgPct: daysApplicable > 0 ? pctSum / daysApplicable : null,
    trend,
  };
}

export interface TargetBreakdown {
  target: Target;
  totalDone: number;
  daysLogged: number;
  avgPerDay: number;
  avgPct: number;
  bestDay: { date: string; done: number } | null;
}

export function getTargetBreakdown(data: WorkoutData, days: number, endKey: string = todayKey()): TargetBreakdown[] {
  const keys = lastNDateKeys(endKey, days);
  return activeTargets(data).map((target) => {
    let totalDone = 0;
    let daysLogged = 0;
    let pctSum = 0;
    let applicableDays = 0;
    let bestDay: { date: string; done: number } | null = null;

    for (const key of keys) {
      if (!isTargetApplicable(target, key)) continue;
      applicableDays += 1;
      const done = data.logs[key]?.[target.id] ?? 0;
      if (done > 0) {
        totalDone += done;
        daysLogged += 1;
        if (!bestDay || done > bestDay.done) bestDay = { date: key, done };
      }
      const pct = target.dailyGoal > 0 ? Math.min(100, (done / target.dailyGoal) * 100) : 0;
      pctSum += pct;
    }

    return {
      target,
      totalDone,
      daysLogged,
      avgPerDay: applicableDays > 0 ? totalDone / applicableDays : 0,
      avgPct: applicableDays > 0 ? pctSum / applicableDays : 0,
      bestDay,
    };
  });
}
