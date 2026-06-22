import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Sparkline } from "@/components/charts/Sparkline";

export function StatCard({
  label,
  value,
  delta,
  deltaDirection,
  spark,
  sparkTone = "accent",
  icon: Icon,
  footer,
  onClick,
  className,
}: {
  label: string;
  value: string;
  delta?: string;
  deltaDirection?: "up" | "down" | "flat";
  spark?: number[];
  sparkTone?: "accent" | "positive" | "warning" | "critical";
  icon?: LucideIcon;
  footer?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className={cn(
        "card flex flex-col p-4 text-left",
        onClick &&
          "transition-all duration-200 ease-spring hover:-translate-y-0.5 hover:shadow-md hover:border-line-strong",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-3">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-ink-3" strokeWidth={1.8} />}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="tabular font-display text-2xl font-semibold tracking-tight text-ink">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "mb-1 inline-flex items-center gap-0.5 text-xs font-medium",
              deltaDirection === "down"
                ? "text-critical"
                : deltaDirection === "flat"
                  ? "text-ink-3"
                  : "text-positive"
            )}
          >
            {deltaDirection === "down" ? (
              <ArrowDownRight className="h-3.5 w-3.5" />
            ) : deltaDirection === "flat" ? null : (
              <ArrowUpRight className="h-3.5 w-3.5" />
            )}
            {delta}
          </span>
        )}
      </div>
      {spark && (
        <div className="mt-3 -mx-1">
          <Sparkline data={spark} tone={sparkTone} height={34} />
        </div>
      )}
      {footer && <div className="mt-2 text-2xs text-ink-3">{footer}</div>}
    </Comp>
  );
}
