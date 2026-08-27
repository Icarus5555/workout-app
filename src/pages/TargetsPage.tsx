import React, { useRef, useState } from 'react';
import { useWorkoutData } from '../storage';
import { useTheme } from '../theme';
import type { Target, WorkoutData } from '../types';
import { categoricalColor } from '../utils/palette';
import { formatAmount } from '../utils/format';
import { todayKey } from '../utils/date';

const UNIT_SUGGESTIONS = ['reps', 'sets', 'kg', 'lb', 'km', 'mi', 'm', 'min', 'sec', 'L', 'mL', 'cal', 'steps'];

function isWorkoutData(v: unknown): v is WorkoutData {
  if (!v || typeof v !== 'object') return false;
  const obj = v as Record<string, unknown>;
  return Array.isArray(obj.targets) && typeof obj.logs === 'object' && obj.logs !== null;
}

export default function TargetsPage() {
  const { data, addTarget, updateTarget, archiveTarget, unarchiveTarget, deleteTarget, replaceAllData, resetAllData } =
    useWorkoutData();
  const { isDark } = useTheme();

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('reps');
  const [goal, setGoal] = useState('20');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{ name: string; unit: string; dailyGoal: string }>({
    name: '',
    unit: '',
    dailyGoal: '',
  });
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const active = data.targets.filter((t) => !t.archivedAt);
  const archived = data.targets.filter((t) => t.archivedAt);

  const goalNum = parseFloat(goal);
  const canAdd = name.trim().length > 0 && Number.isFinite(goalNum) && goalNum > 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdd) return;
    addTarget({ name, unit, dailyGoal: goalNum });
    setName('');
    setGoal('20');
  };

  const startEdit = (t: Target) => {
    setEditingId(t.id);
    setEditDraft({ name: t.name, unit: t.unit, dailyGoal: formatAmount(t.dailyGoal) });
  };

  const saveEdit = (id: string) => {
    const g = parseFloat(editDraft.dailyGoal);
    if (editDraft.name.trim().length === 0 || !Number.isFinite(g) || g <= 0) return;
    updateTarget(id, { name: editDraft.name.trim(), unit: editDraft.unit.trim() || 'count', dailyGoal: g });
    setEditingId(null);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workout-data-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File) => {
    setImportError(null);
    file
      .text()
      .then((text) => {
        const parsed = JSON.parse(text);
        if (!isWorkoutData(parsed)) throw new Error('File does not look like a workout-app export.');
        replaceAllData({ version: 1, targets: parsed.targets, logs: parsed.logs });
      })
      .catch(() => setImportError('Could not import that file - make sure it is a workout-app export.'));
  };

  const handleReset = () => {
    if (window.confirm('Delete all targets and logged history? This cannot be undone.')) {
      resetAllData();
    }
  };

  function renderRow(t: Target) {
    const color = categoricalColor(t.colorSlot, isDark);
    const isEditing = editingId === t.id;

    if (isEditing) {
      return (
        <div className="target-row" key={t.id}>
          <span className="target-swatch" style={{ background: color }} aria-hidden="true" />
          <div className="target-meta field-row" style={{ gap: 8 }}>
            <input
              className="input"
              style={{ minWidth: 100 }}
              value={editDraft.name}
              onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
              aria-label="Target name"
            />
            <input
              className="input"
              style={{ maxWidth: 90 }}
              type="number"
              min={0}
              step="any"
              value={editDraft.dailyGoal}
              onChange={(e) => setEditDraft((d) => ({ ...d, dailyGoal: e.target.value }))}
              aria-label="Daily goal"
            />
            <input
              className="input"
              style={{ maxWidth: 90 }}
              list="unit-suggestions"
              value={editDraft.unit}
              onChange={(e) => setEditDraft((d) => ({ ...d, unit: e.target.value }))}
              aria-label="Unit"
            />
          </div>
          <div className="target-actions">
            <button className="btn btn-primary btn-sm" onClick={() => saveEdit(t.id)}>
              Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>
              Cancel
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className={`target-row${t.archivedAt ? ' is-archived' : ''}`} key={t.id}>
        <span className="target-swatch" style={{ background: color }} aria-hidden="true" />
        <div className="target-meta">
          <div className="target-name">{t.name}</div>
          <div className="target-goal">
            {formatAmount(t.dailyGoal)} {t.unit} / day
          </div>
        </div>
        <div className="target-actions">
          {!t.archivedAt && (
            <button className="btn btn-ghost btn-sm" onClick={() => startEdit(t)}>
              Edit
            </button>
          )}
          {t.archivedAt ? (
            <button className="btn btn-ghost btn-sm" onClick={() => unarchiveTarget(t.id)}>
              Restore
            </button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => archiveTarget(t.id)}>
              Archive
            </button>
          )}
          <button
            className="btn btn-ghost btn-sm btn-danger"
            onClick={() => {
              if (window.confirm(`Delete "${t.name}" and all of its logged history?`)) deleteTarget(t.id);
            }}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Targets</h1>
          <p className="page-subtitle">Define what you want to hit every day. Archive a target to stop logging it without losing history.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Add a target</h2>
        </div>
        <form onSubmit={handleAdd}>
          <div className="field-row">
            <div className="field" style={{ flex: 2 }}>
              <label className="field-label" htmlFor="new-target-name">
                Name
              </label>
              <input
                id="new-target-name"
                className="input"
                placeholder="e.g. Push-ups"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="new-target-goal">
                Daily goal
              </label>
              <input
                id="new-target-goal"
                className="input"
                type="number"
                min={0}
                step="any"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="new-target-unit">
                Unit
              </label>
              <input
                id="new-target-unit"
                className="input"
                list="unit-suggestions"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
              <datalist id="unit-suggestions">
                {UNIT_SUGGESTIONS.map((u) => (
                  <option value={u} key={u} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="form-actions" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit" disabled={!canAdd}>
              Add target
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Active targets</h2>
          <span className="text-muted" style={{ fontSize: 12 }}>
            {active.length} active
          </span>
        </div>
        {active.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">🎯</span>
            <p>No active targets yet - add your first one above.</p>
          </div>
        ) : (
          <div className="target-list">{active.map(renderRow)}</div>
        )}
      </div>

      {archived.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Archived</h2>
            <span className="text-muted" style={{ fontSize: 12 }}>
              {archived.length} archived
            </span>
          </div>
          <div className="target-list">{archived.map(renderRow)}</div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Your data</h2>
        </div>
        <p className="text-secondary" style={{ fontSize: 13, marginBottom: 12 }}>
          Everything is stored locally in this browser. Export a backup now and then, or move it to another device.
        </p>
        <div className="row-wrap">
          <button className="btn" onClick={handleExport}>
            Export backup (.json)
          </button>
          <button className="btn" onClick={() => fileInputRef.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="visually-hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = '';
            }}
          />
          <span className="spacer" />
          <button className="btn btn-danger" onClick={handleReset}>
            Reset all data
          </button>
        </div>
        {importError && (
          <p className="badge" style={{ marginTop: 10, color: 'var(--status-critical)' }}>
            {importError}
          </p>
        )}
      </div>
    </div>
  );
}
