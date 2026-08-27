import { useMemo, useState } from 'react';
import { useWorkoutData } from '../storage';
import { useTheme } from '../theme';
import Modal from '../components/Modal';
import DayLogEditor from '../components/DayLogEditor';
import {
  addDays,
  formatHuman,
  formatHumanFull,
  formatMonthYear,
  getMonthMatrix,
  parseKey,
  startOfMonth,
  toKey,
  todayKey,
  weekdayLabels,
} from '../utils/date';
import { getDayStat } from '../utils/stats';
import { HEAT_SCALE_LABELS, heatColor, heatScaleSwatches } from '../utils/palette';

interface HoverInfo {
  key: string;
  x: number;
  y: number;
}

export default function CalendarPage() {
  const { data } = useWorkoutData();
  const { isDark } = useTheme();
  const [monthAnchor, setMonthAnchor] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const weeks = useMemo(() => getMonthMatrix(monthAnchor), [monthAnchor]);
  const today = todayKey();
  const month = monthAnchor.getMonth();
  const swatches = heatScaleSwatches(isDark);

  const goToPrevMonth = () => setMonthAnchor((m) => startOfMonth(addDays(startOfMonth(m), -1)));
  const goToNextMonth = () => setMonthAnchor((m) => startOfMonth(addDays(startOfMonth(m), 32)));

  const hoverStat = hover ? getDayStat(data, hover.key) : null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">Darker means closer to (or past) your average daily goal.</p>
        </div>
      </div>

      <div className="card" style={{ position: 'relative' }}>
        <div className="calendar-header">
          <div className="calendar-nav">
            <button className="btn btn-icon" aria-label="Previous month" onClick={goToPrevMonth}>
              ←
            </button>
            <h2 className="card-title" style={{ minWidth: 150, textAlign: 'center' }}>
              {formatMonthYear(monthAnchor)}
            </h2>
            <button className="btn btn-icon" aria-label="Next month" onClick={goToNextMonth}>
              →
            </button>
          </div>
          <button className="btn btn-sm" onClick={() => setMonthAnchor(startOfMonth(new Date()))}>
            This month
          </button>
        </div>

        <div className="calendar-grid">
          {weekdayLabels().map((d) => (
            <div className="calendar-weekday" key={d}>
              {d}
            </div>
          ))}
          {weeks.flat().map((day) => {
            const key = toKey(day);
            const outside = day.getMonth() !== month;
            const isFuture = key > today;
            const stat = getDayStat(data, key);
            const hasData = stat.overallPct !== null && !isFuture;
            const heat = hasData ? heatColor(stat.overallPct as number, isDark) : null;
            const clearHover = () => setHover((h) => (h?.key === key ? null : h));

            return (
              <button
                key={key}
                type="button"
                className={`calendar-cell is-clickable${outside ? ' is-outside' : ''}${key === today ? ' is-today' : ''}${
                  !heat ? ' is-empty' : ''
                }`}
                style={heat ? { background: heat.bg, color: heat.fg === 'light' ? '#ffffff' : '#0b0b0b' } : undefined}
                onClick={() => setSelectedKey(key)}
                onMouseEnter={(e) =>
                  setHover({ key, x: e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2, y: e.currentTarget.offsetTop - 4 })
                }
                onMouseLeave={clearHover}
                onFocus={(e) =>
                  setHover({ key, x: e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2, y: e.currentTarget.offsetTop - 4 })
                }
                onBlur={clearHover}
                aria-label={`${formatHumanFull(day)}: ${
                  hasData ? `${Math.round(stat.overallPct as number)} percent of daily targets` : isFuture ? 'upcoming' : 'no targets logged'
                }`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>

        {hover && hoverStat && (
          <div className="chart-tooltip" style={{ left: hover.x, top: hover.y }}>
            <div className="chart-tooltip-value">{hoverStat.overallPct === null ? 'No data' : `${Math.round(hoverStat.overallPct)}%`}</div>
            <div className="chart-tooltip-label">{formatHuman(parseKey(hover.key))}</div>
          </div>
        )}

        <div className="calendar-legend">
          <span>Less</span>
          {swatches.map((c, i) => (
            <span key={i} className="legend-swatch" style={{ background: c }} title={HEAT_SCALE_LABELS[i]} />
          ))}
          <span>More</span>
        </div>
      </div>

      {selectedKey && (
        <Modal title={formatHumanFull(parseKey(selectedKey))} onClose={() => setSelectedKey(null)}>
          <DayLogEditor dateKey={selectedKey} />
        </Modal>
      )}
    </div>
  );
}
