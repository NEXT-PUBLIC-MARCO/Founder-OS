import { cn } from "@/lib/cn";

export interface Segment<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** A compact tab/filter control with a sliding-feel active pill. */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  size = "md",
  className,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-line bg-surface-2 p-1",
        className
      )}
    >
      {segments.map((seg) => {
        const active = seg.value === value;
        return (
          <button
            key={seg.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(seg.value)}
            className={cn(
              "relative inline-flex items-center gap-1.5 rounded-lg font-medium transition-colors",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-sm",
              active
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-3 hover:text-ink"
            )}
          >
            {seg.label}
            {seg.count !== undefined && (
              <span
                className={cn(
                  "tabular text-2xs",
                  active ? "text-ink-2" : "text-ink-3"
                )}
              >
                {seg.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
