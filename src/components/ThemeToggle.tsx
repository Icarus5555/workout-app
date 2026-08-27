import { useTheme, type ThemePref } from '../theme';

const OPTIONS: { key: ThemePref; label: string; title: string }[] = [
  { key: 'system', label: '🖥️', title: 'Match system' },
  { key: 'light', label: '☀️', title: 'Light' },
  { key: 'dark', label: '🌙', title: 'Dark' },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="segmented" role="group" aria-label="Theme">
      {OPTIONS.map((opt) => (
        <button
          key={opt.key}
          className={opt.key === theme ? 'active' : ''}
          onClick={() => setTheme(opt.key)}
          title={opt.title}
          aria-label={opt.title}
          aria-pressed={opt.key === theme}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
