import { cn } from "@/lib/cn";

const toneClass = {
  accent: "bg-accent",
  positive: "bg-positive",
  warning: "bg-warning",
  critical: "bg-critical",
  info: "bg-info",
  neutral: "bg-ink-3",
} as const;

export function ProgressBar({
  value,
  tone = "accent",
  className,
  trackClassName,
}: {
  value: number;
  tone?: keyof typeof toneClass;
  className?: string;
  trackClassName?: string;
}) {
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", trackClassName)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-spring",
          toneClass[tone],
          className
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
