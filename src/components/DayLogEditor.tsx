import { useWorkoutData } from '../storage';
import { useTheme } from '../theme';
import { applicableTargets, getDayStat } from '../utils/stats';
import { categoricalColor } from '../utils/palette';
import { formatAmount, formatPct, stepFor } from '../utils/format';
import ProgressBar from './ProgressBar';

interface DayLogEditorProps {
  dateKey: string;
}

export default function DayLogEditor({ dateKey }: DayLogEditorProps) {
  const { data, setEntry } = useWorkoutData();
  const { isDark } = useTheme();
  const targets = applicableTargets(data, dateKey);
  const stat = getDayStat(data, dateKey);

  if (data.targets.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">🎯</span>
        <p>You haven&apos;t added any targets yet.</p>
        <p className="text-muted">Head to the Targets tab to set your first daily goal.</p>
      </div>
    );
  }

  if (targets.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📅</span>
        <p>No targets were active on this date.</p>
      </div>
    );
  }

  const metCount = stat.targets.filter((t) => t.cappedPct >= 100).length;

  return (
    <div>
      <div className="row-wrap" style={{ marginBottom: 14 }}>
        <ProgressBar pct={stat.overallPct ?? 0} color="var(--accent)" trackClassName="day-summary-track" />
        <span className="text-secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
          {metCount}/{targets.length} met · {formatPct(stat.overallPct ?? 0)}
        </span>
      </div>

      <div>
        {stat.targets.map(({ target, done, cappedPct }) => {
          const color = categoricalColor(target.colorSlot, isDark);
          const step = stepFor(target.dailyGoal);
          const clampStep = (n: number) => Math.round(n * 100) / 100;

          const commit = (next: number) => setEntry(dateKey, target.id, Math.max(0, clampStep(next)));

          return (
            <div className="log-row" key={target.id}>
              <span className="target-swatch" style={{ background: color }} aria-hidden="true" />
              <div className="log-row-main">
                <div className="log-row-top">
                  <span className="target-name">{target.name}</span>
                  <span className="text-muted" style={{ fontSize: 12 }}>
                    {formatAmount(done)} / {formatAmount(target.dailyGoal)} {target.unit} · {formatPct(cappedPct)}
                  </span>
                </div>
                <ProgressBar pct={cappedPct} color={color} />
              </div>
              <div className="log-row-input-group">
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label={`Decrease ${target.name}`}
                  onClick={() => commit(done - step)}
                >
                  −
                </button>
                <input
                  type="number"
                  className="log-input"
                  value={formatAmount(done)}
                  min={0}
                  step={step}
                  aria-label={`${target.name} done (${target.unit})`}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    commit(Number.isFinite(v) ? v : 0);
                  }}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label={`Increase ${target.name}`}
                  onClick={() => commit(done + step)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  title={`Set to goal (${formatAmount(target.dailyGoal)})`}
                  aria-label={`Mark ${target.name} complete`}
                  onClick={() => commit(target.dailyGoal)}
                >
                  ✓
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
