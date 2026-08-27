import { useRef, useState } from 'react';
import type { TrendPoint } from '../utils/stats';
import { formatShort, parseKey } from '../utils/date';

interface TrendChartProps {
  points: TrendPoint[];
}

const W = 640;
const H = 220;
const M = { top: 20, right: 16, bottom: 26, left: 34 };
const PLOT_W = W - M.left - M.right;
const PLOT_H = H - M.top - M.bottom;

function xAt(i: number, n: number): number {
  if (n <= 1) return M.left;
  return M.left + (i / (n - 1)) * PLOT_W;
}

function yAt(pct: number): number {
  return M.top + (1 - Math.max(0, Math.min(100, pct)) / 100) * PLOT_H;
}

export default function TrendChart({ points }: TrendChartProps) {
  const [showTable, setShowTable] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const n = points.length;

  const updateHoverFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || n === 0) return;
    const rect = svg.getBoundingClientRect();
    const localX = ((clientX - rect.left) / rect.width) * W;
    const t = (localX - M.left) / PLOT_W;
    const idx = Math.round(t * (n - 1));
    setHoverIdx(Math.max(0, Math.min(n - 1, idx)));
  };

  // Build line + area segments, breaking wherever a day has no applicable targets (pct === null).
  const segments: { d: string; area: string }[] = [];
  let current: { x: number; y: number }[] = [];
  points.forEach((p, i) => {
    if (p.pct === null) {
      if (current.length > 1) segments.push(toSegment(current));
      current = [];
      return;
    }
    current.push({ x: xAt(i, n), y: yAt(p.pct) });
  });
  if (current.length > 1) segments.push(toSegment(current));

  function toSegment(pts: { x: number; y: number }[]) {
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const base = M.top + PLOT_H;
    const area = `${d} L ${pts[pts.length - 1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z`;
    return { d, area };
  }

  let lastIdx = -1;
  for (let i = n - 1; i >= 0; i--) {
    if (points[i].pct !== null) {
      lastIdx = i;
      break;
    }
  }

  const tickIdxs = n > 1 ? Array.from(new Set([0, Math.round((n - 1) / 2), n - 1])) : [0];
  const hover = hoverIdx !== null ? points[hoverIdx] : null;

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
                <th>Date</th>
                <th className="num">Completion</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.date}>
                  <td>{formatShort(parseKey(p.date))}</td>
                  <td className="num">{p.pct === null ? '—' : `${Math.round(p.pct)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="chart-svg-wrap"
          style={{ position: 'relative' }}
          onMouseLeave={() => setHoverIdx(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setHoverIdx((i) => Math.min(n - 1, (i ?? -1) + 1));
            if (e.key === 'ArrowLeft') setHoverIdx((i) => Math.max(0, (i ?? n) - 1));
            if (e.key === 'Escape') setHoverIdx(null);
          }}
          onFocus={() => setHoverIdx((i) => i ?? lastIdx)}
          onBlur={() => setHoverIdx(null)}
          tabIndex={0}
          role="img"
          aria-label={`Daily completion trend. Most recent value ${lastIdx >= 0 ? Math.round(points[lastIdx].pct as number) : 0} percent.`}
        >
          <svg
            ref={svgRef}
            className="chart-svg"
            viewBox={`0 0 ${W} ${H}`}
            onMouseMove={(e) => updateHoverFromClientX(e.clientX)}
          >
            {[0, 50, 100].map((tick) => (
              <g key={tick}>
                <line x1={M.left} x2={W - M.right} y1={yAt(tick)} y2={yAt(tick)} className="chart-gridline" />
                <text x={M.left - 8} y={yAt(tick)} dy="0.32em" textAnchor="end" className="chart-axis-label">
                  {tick}%
                </text>
              </g>
            ))}

            {tickIdxs.map((i) => (
              <text key={i} x={xAt(i, n)} y={H - 8} textAnchor="middle" className="chart-axis-label">
                {formatShort(parseKey(points[i].date))}
              </text>
            ))}

            {segments.map((seg, i) => (
              <g key={i}>
                <path d={seg.area} fill="var(--accent)" opacity={0.1} stroke="none" />
                <path d={seg.d} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            ))}

            {lastIdx >= 0 && (
              <g>
                <circle cx={xAt(lastIdx, n)} cy={yAt(points[lastIdx].pct as number)} r={5} fill="var(--accent)" stroke="var(--surface-card)" strokeWidth={2} />
                <text
                  x={xAt(lastIdx, n)}
                  y={yAt(points[lastIdx].pct as number) - 10}
                  textAnchor={lastIdx === n - 1 ? 'end' : 'middle'}
                  className="chart-axis-label"
                  style={{ fill: 'var(--text-secondary)', fontWeight: 700 }}
                >
                  {Math.round(points[lastIdx].pct as number)}%
                </text>
              </g>
            )}

            {hoverIdx !== null && (
              <line
                x1={xAt(hoverIdx, n)}
                x2={xAt(hoverIdx, n)}
                y1={M.top}
                y2={M.top + PLOT_H}
                stroke="var(--baseline)"
                strokeWidth={1}
              />
            )}
            {hoverIdx !== null && hover && hover.pct !== null && (
              <circle cx={xAt(hoverIdx, n)} cy={yAt(hover.pct)} r={4} fill="var(--accent)" stroke="var(--surface-card)" strokeWidth={2} />
            )}
          </svg>

          {hoverIdx !== null && hover && (
            <div
              className="chart-tooltip"
              style={{
                left: `${(xAt(hoverIdx, n) / W) * 100}%`,
                top: `${((hover.pct !== null ? yAt(hover.pct) : M.top) / H) * 100}%`,
              }}
            >
              <div className="chart-tooltip-value">{hover.pct === null ? 'No data' : `${Math.round(hover.pct)}%`}</div>
              <div className="chart-tooltip-label">{formatShort(parseKey(hover.date))}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
