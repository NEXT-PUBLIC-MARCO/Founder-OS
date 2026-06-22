import { useId } from "react";

/** A tiny inline trend line for KPI cards. Pure, no axes, no interaction. */
export function Sparkline({
  data,
  tone = "accent",
  height = 36,
  fill = true,
}: {
  data: number[];
  tone?: "accent" | "positive" | "warning" | "critical";
  height?: number;
  fill?: boolean;
}) {
  const gid = useId().replace(/:/g, "");
  const W = 120;
  const H = height;
  const pad = 3;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const stroke = `hsl(var(--${tone === "accent" ? "accent" : tone}))`;

  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = pad + (1 - (v - min) / span) * (H - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${pts.join(" L ")}`;
  const area = `${line} L ${W - pad},${H} L ${pad},${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" height={H}>
      <defs>
        <linearGradient id={`sp-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.22" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#sp-${gid})`} />}
      <path d={line} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
