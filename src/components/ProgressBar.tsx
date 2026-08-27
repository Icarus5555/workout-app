interface ProgressBarProps {
  pct: number; // 0-100+, will be visually capped at 100
  color: string;
  trackClassName?: string;
}

export default function ProgressBar({ pct, color, trackClassName }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, pct));
  return (
    <div
      className={`progress-track${trackClassName ? ` ${trackClassName}` : ''}`}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="progress-fill" style={{ width: `${width}%`, background: color }} />
    </div>
  );
}
