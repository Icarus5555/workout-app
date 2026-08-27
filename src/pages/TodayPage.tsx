import { useState } from 'react';
import { useWorkoutData } from '../storage';
import DayRing from '../components/DayRing';
import DayLogEditor from '../components/DayLogEditor';
import { addDaysKey, formatHumanFull, parseKey, todayKey } from '../utils/date';
import { getDayStat, getStreaks } from '../utils/stats';

export default function TodayPage() {
  const { data } = useWorkoutData();
  const [dateKey, setDateKey] = useState(todayKey());
  const isToday = dateKey === todayKey();

  const stat = getDayStat(data, dateKey);
  const streaks = getStreaks(data);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isToday ? 'Today' : 'Log a day'}</h1>
          <p className="page-subtitle">Log how much you've done against each daily target.</p>
        </div>
        {streaks.current > 0 && (
          <span className="badge badge-good">🔥 {streaks.current}-day streak</span>
        )}
      </div>

      <div className="card">
        <div className="day-nav" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <button className="btn btn-icon" aria-label="Previous day" onClick={() => setDateKey((d) => addDaysKey(d, -1))}>
            ←
          </button>
          <span className="day-nav-label">{formatHumanFull(parseKey(dateKey))}</span>
          <button className="btn btn-icon" aria-label="Next day" onClick={() => setDateKey((d) => addDaysKey(d, 1))}>
            →
          </button>
        </div>

        {!isToday && (
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <button className="btn btn-sm" onClick={() => setDateKey(todayKey())}>
              Jump to today
            </button>
          </div>
        )}

        {data.targets.length > 0 && (
          <div className="day-ring-wrap" style={{ marginBottom: 18 }}>
            <DayRing pct={stat.overallPct} />
            <div>
              <div className="day-ring-value">
                {stat.targets.filter((t) => t.cappedPct >= 100).length}/{stat.targets.length} targets met
              </div>
              <div className="day-ring-caption">
                {stat.overallPct === null ? 'No targets were active this day.' : `${Math.round(stat.overallPct)}% average completion`}
              </div>
            </div>
          </div>
        )}

        <DayLogEditor dateKey={dateKey} />
      </div>
    </div>
  );
}
