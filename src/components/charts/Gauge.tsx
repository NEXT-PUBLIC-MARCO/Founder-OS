/**
 * A radial gauge used for goal attainment and aggregate health. The arc fills
 * proportionally and is color-keyed so the glance answers "are we good?".
 */
export function Gauge({
  value,
  size = 132,
  label,
  sublabel,
  tone = "accent",
}: {
  value: number;
  size?: number;
  label?: string;
  sublabel?: string;
  tone?: "accent" | "positive" | "warning" | "critical";
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  // 270° arc starting from the bottom-left.
  const startAngle = 135;
  const sweep = 270;
  const circumference = 2 * Math.PI * r;
  const arcLen = (sweep / 360) * circumference;
  const filled = (Math.max(0, Math.min(100, value)) / 100) * arcLen;
  const color = `hsl(var(--${tone === "accent" ? "accent" : tone}))`;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-[0deg]">
        <g transform={`rotate(${startAngle} ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="hsl(var(--surface-3))"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arcLen} ${circumference}`}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
            style={{ transition: "stroke-dasharray 0.9s cubic-bezier(0.16,1,0.3,1)" }}
          />
        </g>
      </svg>
      <div className="absolute flex flex-col items-center">
        {label && (
          <span className="tabular font-display text-2xl font-semibold text-ink">
            {label}
          </span>
        )}
        {sublabel && <span className="text-2xs text-ink-3">{sublabel}</span>}
      </div>
    </div>
  );
}
