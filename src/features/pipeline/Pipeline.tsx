import { useMemo, useState } from "react";
import { Plus, GitBranch, Trophy, Target } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LeadCard } from "./LeadCard";
import { PIPELINE_STAGES, STAGE_META } from "./stageMeta";
import { moneyCompact, money } from "@/lib/format";

export function Pipeline() {
  const ws = useStore((s) => s.ws);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const [showClosed, setShowClosed] = useState(false);

  const stats = useMemo(() => {
    const open = ws.leads.filter((l) => PIPELINE_STAGES.includes(l.stage));
    const weighted = open.reduce((s, l) => s + (l.value * l.probability) / 100, 0);
    const won = ws.leads
      .filter((l) => l.stage === "won")
      .reduce((s, l) => s + l.value, 0);
    return {
      open: open.length,
      total: open.reduce((s, l) => s + l.value, 0),
      weighted,
      won,
    };
  }, [ws.leads]);

  const columns = PIPELINE_STAGES.map((stage) => {
    const leads = ws.leads.filter((l) => l.stage === stage);
    return {
      stage,
      leads,
      value: leads.reduce((s, l) => s + l.value, 0),
    };
  });

  const closed = ws.leads.filter((l) => l.stage === "won" || l.stage === "lost");

  return (
    <div>
      <PageHeader
        title="Pipeline"
        description="Every open opportunity, weighted by how likely it is to close. Drag attention to where the money is."
        action={
          <Button variant="primary" onClick={() => openQuickAdd("lead")}>
            <Plus className="h-4 w-4" />
            New lead
          </Button>
        }
      />

      {/* Summary strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Open deals", value: String(stats.open), icon: GitBranch },
          { label: "Pipeline value", value: moneyCompact(stats.total), icon: Target },
          { label: "Weighted forecast", value: moneyCompact(stats.weighted), icon: Target },
          { label: "Won this cycle", value: moneyCompact(stats.won), icon: Trophy },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-3">{s.label}</span>
              <s.icon className="h-4 w-4 text-ink-3" strokeWidth={1.8} />
            </div>
            <div className="tabular mt-1 font-display text-xl font-semibold text-ink">
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Board */}
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-4 sm:grid sm:min-w-0 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((col) => {
            const meta = STAGE_META[col.stage];
            return (
              <div key={col.stage} className="w-72 shrink-0 sm:w-auto">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    <span className="text-sm font-semibold text-ink">{meta.label}</span>
                    <span className="tabular text-2xs text-ink-3">{col.leads.length}</span>
                  </div>
                  <span className="tabular text-2xs font-medium text-ink-3">
                    {moneyCompact(col.value)}
                  </span>
                </div>
                <div className="space-y-2.5 rounded-2xl bg-surface-2/40 p-2">
                  {col.leads.length > 0 ? (
                    col.leads.map((lead) => <LeadCard key={lead.id} lead={lead} />)
                  ) : (
                    <button
                      onClick={() => openQuickAdd("lead")}
                      className="flex w-full flex-col items-center gap-1 rounded-xl border border-dashed border-line py-8 text-2xs text-ink-3 transition-colors hover:border-line-strong hover:text-ink-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add a {meta.label.toLowerCase()} lead
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Closed deals */}
      <div className="mt-8">
        <button
          onClick={() => setShowClosed((v) => !v)}
          className="mb-3 text-sm font-medium text-ink-2 hover:text-ink"
        >
          {showClosed ? "Hide" : "Show"} closed deals · {closed.length}
        </button>
        {showClosed &&
          (closed.length > 0 ? (
            <div className="card divide-y divide-line">
              {closed.map((l) => (
                <button
                  key={l.id}
                  onClick={() => useStore.getState().openDrawer({ type: "lead", id: l.id })}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface-2"
                >
                  <span className={`h-2 w-2 rounded-full ${STAGE_META[l.stage].dot}`} />
                  <span className="flex-1 truncate text-sm text-ink">{l.company}</span>
                  <span className="text-2xs capitalize text-ink-3">{l.stage}</span>
                  <span className="tabular text-sm font-medium text-ink-2">{money(l.value)}</span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              compact
              icon={Trophy}
              title="No closed deals yet"
              description="Won and lost deals will be archived here so you can learn from both."
            />
          ))}
      </div>
    </div>
  );
}
