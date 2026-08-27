export type TabKey = 'today' | 'calendar' | 'stats' | 'targets';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'stats', label: 'Statistics' },
  { key: 'targets', label: 'Targets' },
];

interface TabNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export default function TabNav({ active, onChange }: TabNavProps) {
  return (
    <nav className="tab-nav" aria-label="Sections">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          className={tab.key === active ? 'active' : ''}
          onClick={() => onChange(tab.key)}
          aria-current={tab.key === active ? 'page' : undefined}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
