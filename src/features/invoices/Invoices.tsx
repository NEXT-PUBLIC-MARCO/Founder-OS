import { useMemo, useState } from "react";
import { Receipt, Plus, Check } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Badge } from "@/components/ui/Badge";
import { Monogram } from "@/components/ui/Monogram";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { money, dueLabel } from "@/lib/format";
import type { InvoiceStatus } from "@/data/types";

type Tone = "neutral" | "accent" | "positive" | "warning" | "critical" | "info";
const STATUS: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "info" },
  paid: { label: "Paid", tone: "positive" },
  overdue: { label: "Overdue", tone: "critical" },
  partial: { label: "Partial", tone: "warning" },
};

type Filter = "all" | "outstanding" | "overdue" | "paid";

export function Invoices() {
  const ws = useStore((s) => s.ws);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const setStatus = useStore((s) => s.setInvoiceStatus);
  const [filter, setFilter] = useState<Filter>("all");

  const stats = useMemo(() => {
    const sum = (f: (s: InvoiceStatus) => boolean) =>
      ws.invoices.filter((i) => f(i.status)).reduce((a, i) => a + i.amount, 0);
    return {
      outstanding: sum((s) => s === "sent" || s === "overdue" || s === "partial"),
      overdue: sum((s) => s === "overdue"),
      paid: sum((s) => s === "paid"),
      draft: ws.invoices.filter((i) => i.status === "draft").length,
    };
  }, [ws.invoices]);

  const counts = {
    all: ws.invoices.length,
    outstanding: ws.invoices.filter((i) =>
      ["sent", "overdue", "partial"].includes(i.status)
    ).length,
    overdue: ws.invoices.filter((i) => i.status === "overdue").length,
    paid: ws.invoices.filter((i) => i.status === "paid").length,
  };

  const filtered = ws.invoices.filter((i) => {
    if (filter === "all") return true;
    if (filter === "outstanding") return ["sent", "overdue", "partial"].includes(i.status);
    return i.status === filter;
  });

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Cash flow, not just accounting. See what's owed, what's late, and clear it without leaving the page."
        action={
          <Button variant="primary" onClick={() => openQuickAdd("invoice")}>
            <Plus className="h-4 w-4" />
            New invoice
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <div className="text-xs text-ink-3">Outstanding</div>
          <div className="tabular mt-1 font-display text-2xl font-semibold text-ink">
            {money(stats.outstanding)}
          </div>
        </div>
        <div className="card border-critical/30 bg-critical-soft/40 p-4">
          <div className="text-xs text-critical">Overdue</div>
          <div className="tabular mt-1 font-display text-2xl font-semibold text-critical">
            {money(stats.overdue)}
          </div>
        </div>
        <div className="card col-span-2 p-4 sm:col-span-1">
          <div className="text-xs text-ink-3">Collected</div>
          <div className="tabular mt-1 font-display text-2xl font-semibold text-positive">
            {money(stats.paid)}
          </div>
        </div>
      </div>

      <div className="mb-4">
        <SegmentedControl<Filter>
          value={filter}
          onChange={setFilter}
          segments={[
            { value: "all", label: "All", count: counts.all },
            { value: "outstanding", label: "Outstanding", count: counts.outstanding },
            { value: "overdue", label: "Overdue", count: counts.overdue },
            { value: "paid", label: "Paid", count: counts.paid },
          ]}
        />
      </div>

      {filtered.length > 0 ? (
        <div className="card divide-y divide-line overflow-hidden">
          {filtered.map((inv) => {
            const client = ws.clients.find((c) => c.id === inv.clientId);
            const payable = ["sent", "overdue", "partial"].includes(inv.status);
            return (
              <div
                key={inv.id}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2"
              >
                <Monogram name={client?.company ?? "—"} hue={client?.hue ?? "slate"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{client?.company}</p>
                  <p className="font-mono text-2xs text-ink-3">{inv.number}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p
                    className={`text-2xs ${
                      inv.status === "overdue"
                        ? "font-medium text-critical"
                        : inv.status === "paid"
                          ? "text-positive"
                          : "text-ink-3"
                    }`}
                  >
                    {inv.status === "paid"
                      ? `paid ${dueLabel(-(inv.paidDaysAgo ?? 0))}`
                      : `due ${dueLabel(inv.dueInDays)}`}
                  </p>
                </div>
                <span className="tabular w-24 shrink-0 text-right text-sm font-semibold text-ink">
                  {money(inv.amount)}
                </span>
                <div className="w-24 shrink-0 text-right">
                  {payable ? (
                    <Button
                      size="sm"
                      variant={inv.status === "overdue" ? "primary" : "secondary"}
                      onClick={() => setStatus(inv.id, "paid")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark paid
                    </Button>
                  ) : (
                    <Badge tone={STATUS[inv.status].tone} dot>
                      {STATUS[inv.status].label}
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Receipt}
          title={filter === "overdue" ? "No overdue invoices" : "No invoices here"}
          description={
            filter === "overdue"
              ? "Every invoice is current. Your cash flow is in good shape."
              : "Create an invoice and track it from draft to paid right here."
          }
        />
      )}
    </div>
  );
}
