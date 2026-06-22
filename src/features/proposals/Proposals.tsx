import { useMemo, useState } from "react";
import { FileText, Eye, Plus } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Badge } from "@/components/ui/Badge";
import { Monogram } from "@/components/ui/Monogram";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { money, moneyCompact, dueLabel } from "@/lib/format";
import type { ProposalStatus } from "@/data/types";

type Tone = "neutral" | "accent" | "positive" | "warning" | "critical" | "info";
const STATUS: Record<ProposalStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "info" },
  viewed: { label: "Viewed", tone: "accent" },
  accepted: { label: "Accepted", tone: "positive" },
  declined: { label: "Declined", tone: "critical" },
  expired: { label: "Expired", tone: "warning" },
};

type Filter = "open" | "accepted" | "all";

export function Proposals() {
  const ws = useStore((s) => s.ws);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const [filter, setFilter] = useState<Filter>("open");

  const stats = useMemo(() => {
    const out = ws.proposals.filter((p) => p.status === "sent" || p.status === "viewed");
    const outValue = out.reduce((s, p) => s + p.value, 0);
    const accepted = ws.proposals.filter((p) => p.status === "accepted");
    const decided = ws.proposals.filter((p) =>
      ["accepted", "declined"].includes(p.status)
    );
    const winRate = decided.length
      ? Math.round((accepted.length / decided.length) * 100)
      : 0;
    return { outValue, outCount: out.length, winRate, acceptedValue: accepted.reduce((s, p) => s + p.value, 0) };
  }, [ws.proposals]);

  const filtered = ws.proposals.filter((p) => {
    if (filter === "all") return true;
    if (filter === "accepted") return p.status === "accepted";
    return ["draft", "sent", "viewed"].includes(p.status);
  });

  return (
    <div>
      <PageHeader
        title="Proposals"
        description="Where deals are won or lost. Track what's been seen, what's gone quiet, and what's about to expire."
        action={
          <Button variant="primary" onClick={() => openQuickAdd("lead")}>
            <Plus className="h-4 w-4" />
            New proposal
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="card p-4">
          <div className="text-xs text-ink-3">Out for decision</div>
          <div className="tabular mt-1 font-display text-xl font-semibold text-ink">
            {moneyCompact(stats.outValue)}
          </div>
          <div className="text-2xs text-ink-3">{stats.outCount} live</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-ink-3">Win rate</div>
          <div className="tabular mt-1 font-display text-xl font-semibold text-ink">
            {stats.winRate}%
          </div>
          <div className="text-2xs text-ink-3">of decided proposals</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-ink-3">Accepted value</div>
          <div className="tabular mt-1 font-display text-xl font-semibold text-positive">
            {moneyCompact(stats.acceptedValue)}
          </div>
          <div className="text-2xs text-ink-3">booked work</div>
        </div>
      </div>

      <div className="mb-4">
        <SegmentedControl<Filter>
          value={filter}
          onChange={setFilter}
          segments={[
            { value: "open", label: "Open" },
            { value: "accepted", label: "Accepted" },
            { value: "all", label: "All" },
          ]}
        />
      </div>

      {filtered.length > 0 ? (
        <div className="card divide-y divide-line overflow-hidden">
          {filtered.map((p) => {
            const client = ws.clients.find((c) => c.id === p.clientId);
            const expiringSoon =
              p.expiresInDays !== null && p.expiresInDays >= 0 && p.expiresInDays <= 7;
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:flex-nowrap"
              >
                <Monogram name={client?.company ?? p.title} hue={client?.hue ?? "slate"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.title}</p>
                  <p className="text-2xs text-ink-3">
                    {client?.company}
                    {p.sentDaysAgo !== null && ` · sent ${p.sentDaysAgo}d ago`}
                  </p>
                </div>
                {p.views > 0 && (
                  <span className="hidden items-center gap-1 text-2xs text-ink-3 sm:flex">
                    <Eye className="h-3.5 w-3.5" />
                    {p.views}
                  </span>
                )}
                {p.expiresInDays !== null && p.expiresInDays >= 0 && (
                  <span
                    className={`hidden text-2xs sm:block ${expiringSoon ? "font-medium text-warning" : "text-ink-3"}`}
                  >
                    expires {dueLabel(p.expiresInDays)}
                  </span>
                )}
                <span className="tabular w-20 shrink-0 text-right text-sm font-semibold text-ink">
                  {money(p.value)}
                </span>
                <Badge tone={STATUS[p.status].tone} dot>
                  {STATUS[p.status].label}
                </Badge>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No proposals in this view"
          description="Draft a proposal from a lead and it'll show up here, tracked from sent to signed."
          action={
            <Button variant="primary" onClick={() => openQuickAdd("lead")}>
              Create a proposal
            </Button>
          }
        />
      )}
    </div>
  );
}
