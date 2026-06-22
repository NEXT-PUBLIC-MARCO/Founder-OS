import { useNavigate } from "react-router-dom";
import { AlertTriangle, Clock, TrendingUp, ChevronRight, Check } from "lucide-react";
import { useStore } from "@/store/useStore";
import { getNextActions, type ActionSeverity } from "@/lib/insights";
import { cn } from "@/lib/cn";

const severityMeta: Record<
  ActionSeverity,
  { icon: typeof AlertTriangle; ring: string; chip: string }
> = {
  critical: {
    icon: AlertTriangle,
    ring: "bg-critical-soft text-critical",
    chip: "bg-critical",
  },
  warning: { icon: Clock, ring: "bg-warning-soft text-warning", chip: "bg-warning" },
  opportunity: {
    icon: TrendingUp,
    ring: "bg-positive-soft text-positive",
    chip: "bg-positive",
  },
};

export function NextActions() {
  const ws = useStore((s) => s.ws);
  const navigate = useNavigate();
  const actions = getNextActions(ws, 4);

  return (
    <div className="card flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="eyebrow mb-1">Next best actions</div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Start here
          </h2>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft text-accent-ink">
          <TrendingUp className="h-4 w-4" />
        </span>
      </div>

      {actions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <span className="mb-2 grid h-10 w-10 place-items-center rounded-full bg-positive-soft text-positive">
            <Check className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-ink">You're all caught up</p>
          <p className="text-2xs text-ink-3">Nothing urgent. Go do deep work.</p>
        </div>
      ) : (
        <ol className="-mx-2 flex-1 space-y-0.5">
          {actions.map((a, i) => {
            const meta = severityMeta[a.severity];
            return (
              <li key={a.id}>
                <button
                  onClick={() => navigate(a.to)}
                  className="group flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="relative mt-0.5 shrink-0">
                    <span className={cn("grid h-7 w-7 place-items-center rounded-lg", meta.ring)}>
                      <meta.icon className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                    <span className="tabular absolute -left-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-ink text-[9px] font-bold text-canvas">
                      {i + 1}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium leading-snug text-ink">
                      {a.title}
                    </span>
                    <span className="mt-0.5 block text-2xs text-ink-3">{a.reason}</span>
                  </span>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
