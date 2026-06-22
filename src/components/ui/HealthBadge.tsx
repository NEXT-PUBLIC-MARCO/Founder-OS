import { cn } from "@/lib/cn";
import { BAND_LABEL, type HealthBand } from "@/lib/health";

const bandTone: Record<HealthBand, string> = {
  thriving: "text-positive bg-positive-soft",
  steady: "text-info bg-info-soft",
  at_risk: "text-warning bg-warning-soft",
  critical: "text-critical bg-critical-soft",
};

const bandDot: Record<HealthBand, string> = {
  thriving: "bg-positive",
  steady: "bg-info",
  at_risk: "bg-warning",
  critical: "bg-critical",
};

export function HealthBadge({
  band,
  score,
  showScore = true,
  className,
}: {
  band: HealthBand;
  score: number;
  showScore?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-semibold",
        bandTone[band],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", bandDot[band])} />
      {BAND_LABEL[band]}
      {showScore && <span className="tabular opacity-70">· {score}</span>}
    </span>
  );
}

/** A pure indicator dot for dense tables. */
export function HealthDot({ band, className }: { band: HealthBand; className?: string }) {
  return (
    <span
      title={BAND_LABEL[band]}
      className={cn("inline-block h-2 w-2 rounded-full", bandDot[band], className)}
    />
  );
}
