import { useId, useRef, useState } from "react";
import { moneyCompact, money } from "@/lib/format";

export interface AreaSeriesPoint {
  label: string;
  value: number;
  target?: number;
}

const W = 720;
const H = 260;
const PAD = { top: 18, right: 8, bottom: 8, left: 8 };

/** Build a smooth (Catmull-Rom → cubic Bézier) path through the points. */
function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  const d: string[] = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d.push(`C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`);
  }
  return d.join(" ");
}

export function AreaChart({ data }: { data: AreaSeriesPoint[] }) {
  const gid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(...data.map((d) => Math.max(d.value, d.target ?? 0))) * 1.12;
  const min = 0;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const x = (i: number) => PAD.left + (i / (data.length - 1)) * innerW;
  const y = (v: number) => PAD.top + innerH - ((v - min) / (max - min)) * innerH;

  const valuePts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const line = smoothPath(valuePts);
  const area = `${line} L ${valuePts[valuePts.length - 1].x} ${H - PAD.bottom} L ${valuePts[0].x} ${H - PAD.bottom} Z`;
  const targetPts = data.map((d, i) => ({ x: x(i), y: y(d.target ?? 0) }));
  const targetLine = smoothPath(targetPts);

  const onMove = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / innerW) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-[200px] w-full touch-none sm:h-[240px]"
        preserveAspectRatio="none"
        onPointerMove={onMove}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.28" />
            <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* horizontal guides */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={PAD.top + innerH * t}
            y2={PAD.top + innerH * t}
            stroke="hsl(var(--line))"
            strokeWidth={1}
            strokeDasharray="2 5"
          />
        ))}

        <path d={area} fill={`url(#fill-${gid})`} />
        <path
          d={targetLine}
          fill="none"
          stroke="hsl(var(--ink-3))"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          opacity={0.6}
        />
        <path
          d={line}
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {active !== null && (
          <g>
            <line
              x1={valuePts[active].x}
              x2={valuePts[active].x}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="hsl(var(--accent))"
              strokeWidth={1}
              opacity={0.4}
            />
            <circle
              cx={valuePts[active].x}
              cy={valuePts[active].y}
              r={5}
              fill="hsl(var(--surface))"
              stroke="hsl(var(--accent))"
              strokeWidth={2.5}
            />
          </g>
        )}
      </svg>

      {/* x-axis labels */}
      <div className="mt-2 flex justify-between px-1 text-2xs text-ink-3">
        {data.map((d, i) => (
          <span
            key={d.label}
            className={i === active ? "font-semibold text-ink" : undefined}
          >
            {d.label}
          </span>
        ))}
      </div>

      {/* floating tooltip */}
      {active !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-overlay px-2.5 py-1.5 text-center shadow-md"
          style={{ left: `${(valuePts[active].x / W) * 100}%` }}
        >
          <div className="text-2xs text-ink-3">{data[active].label}</div>
          <div className="tabular text-sm font-semibold text-ink">
            {money(data[active].value)}
          </div>
          {data[active].target !== undefined && (
            <div className="tabular text-2xs text-ink-3">
              target {moneyCompact(data[active].target!)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
