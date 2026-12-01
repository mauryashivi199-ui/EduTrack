export function HorizontalBarChart({ title, subtitle, items = [], valueSuffix = '' }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="panel chart-panel">
      <div className="panel__header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="panel__sub">{subtitle}</p>}
        </div>
      </div>
      <div className="bar-chart">
        {items.map((item) => {
          const pct = Math.max((item.value / maxValue) * 100, item.value > 0 ? 6 : 0);
          return (
            <div key={item.label} className="bar-row">
              <div className="bar-row__meta">
                <span className="bar-row__label">{item.label}</span>
                <strong className="bar-row__value">
                  {item.value}
                  {valueSuffix}
                </strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: item.color || 'linear-gradient(90deg, #4f46e5, #06b6d4)',
                  }}
                />
              </div>
            </div>
          );
        })}
        {items.length === 0 && <p className="empty-cell">No chart data available yet.</p>}
      </div>
    </div>
  );
}

export function AttendanceTrendChart({ title, subtitle, points = [] }) {
  const width = 460;
  const height = 160;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / Math.max(points.length - 1, 1)) * innerW;
    const y = padY + innerH - (Math.min(Math.max(pt.value, 0), 100) / 100) * innerH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = coords.length
    ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(1)} ${height - padY} Z`
    : '';

  return (
    <div className="panel chart-panel">
      <div className="panel__header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="panel__sub">{subtitle}</p>}
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="trend-svg" role="img" aria-label={title}>
        <defs>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[25, 50, 75, 100].map((tick) => {
          const y = padY + innerH - (tick / 100) * innerH;
          return (
            <line
              key={tick}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}
        {areaPath && <path d={areaPath} fill="url(#trendGrad)" />}
        {linePath && (
          <path d={linePath} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
        )}
        {coords.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
            <text x={p.x} y={height - 4} textAnchor="middle" fontSize="10" fill="#64748b">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
