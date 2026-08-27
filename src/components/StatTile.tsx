interface StatTileProps {
  label: string;
  value: string;
  caption?: string;
  valueColor?: string;
}

export default function StatTile({ label, value, caption, valueColor }: StatTileProps) {
  return (
    <div className="stat-tile">
      <span className="stat-label">{label}</span>
      <span className="stat-value" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </span>
      {caption ? <span className="stat-caption">{caption}</span> : null}
    </div>
  );
}
