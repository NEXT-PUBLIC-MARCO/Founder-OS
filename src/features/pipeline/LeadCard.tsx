import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { useStore } from "@/store/useStore";
import { Monogram } from "@/components/ui/Monogram";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { moneyCompact } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ALL_STAGES } from "./stageMeta";
import type { Lead } from "@/data/types";

export function LeadCard({ lead }: { lead: Lead }) {
  const openDrawer = useStore((s) => s.openDrawer);
  const moveLead = useStore((s) => s.moveLead);
  const idx = ALL_STAGES.indexOf(lead.stage);

  const move = (dir: -1 | 1) => (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = ALL_STAGES[idx + dir];
    if (next) moveLead(lead.id, next);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openDrawer({ type: "lead", id: lead.id })}
      onKeyDown={(e) => e.key === "Enter" && openDrawer({ type: "lead", id: lead.id })}
      className="group card-interactive cursor-pointer p-3"
    >
      <div className="flex items-start gap-2.5">
        <Monogram name={lead.company} hue={lead.hue} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-ink">{lead.company}</span>
            <span className="tabular shrink-0 text-sm font-semibold text-ink">
              {moneyCompact(lead.value)}
            </span>
          </div>
          <span className="truncate text-2xs text-ink-3">{lead.contact}</span>
        </div>
      </div>

      <p className="mt-2.5 flex items-start gap-1 text-2xs leading-snug text-ink-2">
        <ArrowUpRight className="mt-px h-3 w-3 shrink-0 text-ink-3" />
        <span className="line-clamp-2">{lead.nextStep}</span>
      </p>

      <div className="mt-2.5">
        <div className="mb-1 flex items-center justify-between text-2xs text-ink-3">
          <span className="capitalize">{lead.source}</span>
          <span className="tabular">{lead.probability}%</span>
        </div>
        <ProgressBar
          value={lead.probability}
          tone={lead.probability >= 60 ? "positive" : lead.probability >= 35 ? "accent" : "neutral"}
        />
      </div>

      {/* Stage move controls — appear on hover */}
      <div className="mt-2 flex items-center justify-between opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={move(-1)}
          disabled={idx <= 0}
          className="grid h-6 w-6 place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink disabled:opacity-30"
          aria-label="Move back a stage"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-2xs text-ink-3">{lead.ageDays}d in stage</span>
        <button
          onClick={move(1)}
          disabled={idx >= ALL_STAGES.length - 1}
          className={cn(
            "grid h-6 w-6 place-items-center rounded-md hover:bg-surface-2 disabled:opacity-30",
            "text-ink-3 hover:text-ink"
          )}
          aria-label="Advance a stage"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
