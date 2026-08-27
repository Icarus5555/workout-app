import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { DailyLog, Target, WorkoutData } from './types';
import { createEmptyData } from './types';
import { todayKey } from './utils/date';

const STORAGE_KEY = 'workout-app-data-v1';

function loadFromStorage(): WorkoutData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.targets) || typeof parsed.logs !== 'object') {
      return createEmptyData();
    }
    return { version: 1, targets: parsed.targets, logs: parsed.logs };
  } catch {
    return createEmptyData();
  }
}

function genId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface NewTargetInput {
  name: string;
  unit: string;
  dailyGoal: number;
}

interface WorkoutDataContextValue {
  data: WorkoutData;
  addTarget: (input: NewTargetInput) => void;
  updateTarget: (id: string, patch: Partial<Pick<Target, 'name' | 'unit' | 'dailyGoal'>>) => void;
  archiveTarget: (id: string) => void;
  unarchiveTarget: (id: string) => void;
  deleteTarget: (id: string) => void;
  setEntry: (dateKey: string, targetId: string, value: number) => void;
  getEntry: (dateKey: string, targetId: string) => number;
  replaceAllData: (next: WorkoutData) => void;
  resetAllData: () => void;
}

const WorkoutDataContext = createContext<WorkoutDataContextValue | null>(null);

export function WorkoutDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WorkoutData>(() => loadFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage full or unavailable (private browsing) - fail quietly, in-memory state still works.
    }
  }, [data]);

  const addTarget = useCallback((input: NewTargetInput) => {
    setData((prev) => {
      const target: Target = {
        id: genId(),
        name: input.name.trim(),
        unit: input.unit.trim() || 'count',
        dailyGoal: input.dailyGoal,
        colorSlot: prev.targets.length % 8,
        createdAt: todayKey(),
        archivedAt: null,
      };
      return { ...prev, targets: [...prev.targets, target] };
    });
  }, []);

  const updateTarget: WorkoutDataContextValue['updateTarget'] = useCallback((id, patch) => {
    setData((prev) => ({
      ...prev,
      targets: prev.targets.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const archiveTarget = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      targets: prev.targets.map((t) => (t.id === id ? { ...t, archivedAt: todayKey() } : t)),
    }));
  }, []);

  const unarchiveTarget = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      targets: prev.targets.map((t) => (t.id === id ? { ...t, archivedAt: null } : t)),
    }));
  }, []);

  const deleteTarget = useCallback((id: string) => {
    setData((prev) => {
      const logs: Record<string, DailyLog> = {};
      for (const [date, entries] of Object.entries(prev.logs)) {
        const { [id]: _removed, ...rest } = entries;
        logs[date] = rest;
      }
      return { ...prev, targets: prev.targets.filter((t) => t.id !== id), logs };
    });
  }, []);

  const setEntry = useCallback((dateKey: string, targetId: string, value: number) => {
    setData((prev) => {
      const dayLog = { ...(prev.logs[dateKey] ?? {}) };
      const clamped = Math.max(0, Number.isFinite(value) ? value : 0);
      if (clamped === 0) {
        delete dayLog[targetId];
      } else {
        dayLog[targetId] = clamped;
      }
      return { ...prev, logs: { ...prev.logs, [dateKey]: dayLog } };
    });
  }, []);

  const getEntry = useCallback(
    (dateKey: string, targetId: string) => data.logs[dateKey]?.[targetId] ?? 0,
    [data.logs],
  );

  const replaceAllData = useCallback((next: WorkoutData) => setData(next), []);

  const resetAllData = useCallback(() => setData(createEmptyData()), []);

  const value = useMemo<WorkoutDataContextValue>(
    () => ({
      data,
      addTarget,
      updateTarget,
      archiveTarget,
      unarchiveTarget,
      deleteTarget,
      setEntry,
      getEntry,
      replaceAllData,
      resetAllData,
    }),
    [data, addTarget, updateTarget, archiveTarget, unarchiveTarget, deleteTarget, setEntry, getEntry, replaceAllData, resetAllData],
  );

  return <WorkoutDataContext.Provider value={value}>{children}</WorkoutDataContext.Provider>;
}

export function useWorkoutData(): WorkoutDataContextValue {
  const ctx = useContext(WorkoutDataContext);
  if (!ctx) throw new Error('useWorkoutData must be used within a WorkoutDataProvider');
  return ctx;
}
