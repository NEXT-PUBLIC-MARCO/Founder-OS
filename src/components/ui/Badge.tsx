import { cn } from "@/lib/cn";

type Tone =
  | "neutral"
  | "accent"
  | "positive"
  | "warning"
  | "critical"
  | "info";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-2 border-line",
  accent: "bg-accent-soft text-accent-ink border-transparent",
  positive: "bg-positive-soft text-positive border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
  critical: "bg-critical-soft text-critical border-transparent",
  info: "bg-info-soft text-info border-transparent",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-2xs font-medium",
        tones[tone],
        className
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", {
            "bg-ink-3": tone === "neutral",
            "bg-accent": tone === "accent",
            "bg-positive": tone === "positive",
            "bg-warning": tone === "warning",
            "bg-critical": tone === "critical",
            "bg-info": tone === "info",
          })}
        />
      )}
      {children}
    </span>
  );
}
