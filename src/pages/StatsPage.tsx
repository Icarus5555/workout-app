import { useWorkoutData } from '../storage';
import StatTile from '../components/StatTile';
import TrendChart from '../components/TrendChart';
import TargetBreakdownChart from '../components/TargetBreakdownChart';
import { getRangeSummary, getStreaks, getTargetBreakdown } from '../utils/stats';

export default function StatsPage() {
  const { data } = useWorkoutData();

  if (data.targets.length === 0) {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Statistics</h1>
            <p className="page-subtitle">Streaks, trends, and per-target breakdowns.</p>
          </div>
        </div>
        <div className="card">
          <div className="empty-state">
            <span className="empty-state-icon">📈</span>
            <p>Add a target and log a few days to unlock your stats.</p>
          </div>
        </div>
      </div>
    );
  }

  const streaks = getStreaks(data);
  const last7 = getRangeSummary(data, 7);
  const last30 = getRangeSummary(data, 30);
  const breakdown = getTargetBreakdown(data, 30);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Statistics</h1>
          <p className="page-subtitle">Streaks, trends, and per-target breakdowns.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatTile label="Current streak" value={`${streaks.current}`} caption={streaks.current === 1 ? 'day' : 'days'} valueColor="var(--status-good)" />
        <StatTile label="Longest streak" value={`${streaks.longest}`} caption={streaks.longest === 1 ? 'day' : 'days'} />
        <StatTile
          label="Last 7 days"
          value={last7.completionRate === null ? '—' : `${Math.round(last7.completionRate)}%`}
          caption="days fully met"
        />
        <StatTile
          label="Last 30 days"
          value={last30.completionRate === null ? '—' : `${Math.round(last30.completionRate)}%`}
          caption="days fully met"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Daily completion</h2>
            <div className="card-subtitle">Average % of goal across active targets, last 30 days</div>
          </div>
        </div>
        <TrendChart points={last30.trend} />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Per-target average</h2>
            <div className="card-subtitle">Average completion by target, last 30 days</div>
          </div>
        </div>
        <TargetBreakdownChart breakdown={breakdown} />
      </div>
    </div>
  );
}
