import { useState } from 'react';
import { WorkoutDataProvider } from './storage';
import { ThemeProvider } from './theme';
import TabNav, { type TabKey } from './components/TabNav';
import ThemeToggle from './components/ThemeToggle';
import TodayPage from './pages/TodayPage';
import CalendarPage from './pages/CalendarPage';
import StatsPage from './pages/StatsPage';
import TargetsPage from './pages/TargetsPage';

function AppShell() {
  const [tab, setTab] = useState<TabKey>('today');

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title">
          <span className="app-title-mark" aria-hidden="true">
            🏋️
          </span>
          <span>Workout Tracker</span>
        </div>
        <ThemeToggle />
      </header>

      <TabNav active={tab} onChange={setTab} />

      <main className="app-main">
        {tab === 'today' && <TodayPage />}
        {tab === 'calendar' && <CalendarPage />}
        {tab === 'stats' && <StatsPage />}
        {tab === 'targets' && <TargetsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WorkoutDataProvider>
        <AppShell />
      </WorkoutDataProvider>
    </ThemeProvider>
  );
}
