import { useState } from 'react';
import type { TargetBreakdown } from '../utils/stats';
import { useTheme } from '../theme';
import { categoricalColor } from '../utils/palette';
import { formatAmount, formatPct } from '../utils/format';
import { formatShort, parseKey } from '../utils/date';

interface TargetBreakdownChartProps {
  breakdown: TargetBreakdown[];
}

const CHART_CAP = 8;

export default function TargetBreakdownChart({ breakdown }: TargetBreakdownChartProps) {
  const { isDark } = useTheme();
  const [showTable, setShowTable] = useState(false);
  const [hover, setHover] = useState<{ id: string; y: number } | null>(null);

  if (breakdown.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📊</span>
        <p>Add a target and log a few days to see per-target stats.</p>
      </div>
    );
  }

  const sorted = [...breakdown].sort((a, b) => b.avgPct - a.avgPct);
  const charted = sorted.slice(0, CHART_CAP);
  const overflow = sorted.length - charted.length;
  const hovered = hover ? breakdown.find((b) => b.target.id === hover.id) : null;

  return (
    <div className="chart-card">
      <div className="chart-toolbar">
        <button className="btn btn-sm" onClick={() => setShowTable((s) => !s)}>
          {showTable ? 'Chart view' : 'Table view'}
        </button>
      </div>

      {showTable ? (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Target</th>
                <th className="num">Avg completion</th>
                <th className="num">Avg / day</th>
                <th>Best day</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((b) => (
                <tr key={b.target.id}>
                  <td>{b.target.name}</td>
                  <td className="num">{formatPct(b.avgPct)}</td>
                  <td className="num">
                    {formatAmount(b.avgPerDay)} {b.target.unit}
                  </td>
                  <td>
                    {b.bestDay ? `${formatAmount(b.bestDay.done)} ${b.target.unit} · ${formatShort(parseKey(b.bestDay.date))}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {charted.map((b) => {
              const color = categoricalColor(b.target.colorSlot, isDark);
              const pct = Math.max(0, Math.min(100, b.avgPct));
              return (
                <div
                  key={b.target.id}
                  className="row"
                  style={{ gap: 10, borderRadius: 4, background: hover?.id === b.target.id ? 'var(--surface-sunken)' : undefined }}
                  onMouseEnter={(e) => setHover({ id: b.target.id, y: e.currentTarget.offsetTop })}
                  onMouseLeave={() => setHover((h) => (h?.id === b.target.id ? null : h))}
                  onFocus={(e) => setHover({ id: b.target.id, y: e.currentTarget.offsetTop })}
                  onBlur={() => setHover((h) => (h?.id === b.target.id ? null : h))}
                  tabIndex={0}
                >
                  <span
                    style={{
                      width: 108,
                      flexShrink: 0,
                      fontSize: 12,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={b.target.name}
                  >
                    {b.target.name}
                  </span>
                  <div style={{ position: 'relative', flex: 1, height: 14, borderRadius: 3, background: 'var(--surface-sunken)' }}>
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: `${pct}%`,
                        background: color,
                        borderRadius: 3,
                        transition: 'width 200ms ease',
                      }}
                    />
                  </div>
                  <span style={{ width: 42, flexShrink: 0, fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {Math.round(b.avgPct)}%
                  </span>
                </div>
              );
            })}
          </div>

          {overflow > 0 && (
            <p className="text-muted" style={{ fontSize: 11, marginTop: 10 }}>
              +{overflow} more target{overflow === 1 ? '' : 's'} - see table view for the full list.
            </p>
          )}

          {hovered && hover && (
            <div className="chart-tooltip" style={{ position: 'absolute', left: 130, top: hover.y - 6 }}>

              <div className="chart-tooltip-row">
                <span className="legend-swatch-dot" style={{ background: categoricalColor(hovered.target.colorSlot, isDark) }} />
                <span className="chart-tooltip-value">{formatPct(hovered.avgPct)}</span>
              </div>
              <div className="chart-tooltip-label">
                {hovered.target.name} · {formatAmount(hovered.avgPerDay)} {hovered.target.unit}/day avg
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
