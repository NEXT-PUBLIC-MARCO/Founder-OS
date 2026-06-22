import { useMemo, useState } from "react";
import { Users, Plus, Clock } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Monogram } from "@/components/ui/Monogram";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HealthBadge } from "@/components/ui/HealthBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { scoreClient } from "@/lib/health";
import { money } from "@/lib/format";
import type { Client } from "@/data/types";

type Filter = "all" | "key" | "growth" | "prospect";

function ClientCard({ client }: { client: Client }) {
  const invoices = useStore((s) => s.ws.invoices);
  const projects = useStore((s) => s.ws.projects);
  const openDrawer = useStore((s) => s.openDrawer);
  const health = scoreClient(client, invoices);
  const activeProjects = projects.filter(
    (p) => p.clientId === client.id && p.status !== "shipped"
  ).length;

  return (
    <button
      onClick={() => openDrawer({ type: "client", id: client.id })}
      className="card-interactive flex flex-col p-4 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Monogram name={client.company} hue={client.hue} size="lg" />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-ink">{client.company}</h3>
            <p className="truncate text-2xs text-ink-3">{client.name}</p>
          </div>
        </div>
        <HealthBadge band={health.band} score={health.score} showScore={false} />
      </div>

      <p className="mt-3 text-2xs text-ink-3">{client.industry} · {client.location}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {client.tier === "key" && <Badge tone="accent">Key account</Badge>}
        {client.mrr > 0 && <Badge tone="positive">{money(client.mrr)}/mo</Badge>}
        {activeProjects > 0 && (
          <Badge tone="neutral">
            {activeProjects} active project{activeProjects > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-2xs text-ink-3">
        <Clock className="h-3 w-3" />
        Last contact{" "}
        {client.lastContactDays === 0
          ? "today"
          : `${client.lastContactDays} day${client.lastContactDays > 1 ? "s" : ""} ago`}
      </div>
    </button>
  );
}

export function Clients() {
  const ws = useStore((s) => s.ws);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(
    () => ({
      all: ws.clients.length,
      key: ws.clients.filter((c) => c.tier === "key").length,
      growth: ws.clients.filter((c) => c.tier === "growth").length,
      prospect: ws.clients.filter((c) => c.tier === "prospect").length,
    }),
    [ws.clients]
  );

  const totalMrr = ws.clients.reduce((s, c) => s + c.mrr, 0);
  const filtered = ws.clients.filter((c) => filter === "all" || c.tier === filter);

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Relationships are the asset. Health blends recency, payment behaviour, and recurring revenue so nothing valuable goes cold."
        action={
          <Button variant="primary" onClick={() => openQuickAdd("client")}>
            <Plus className="h-4 w-4" />
            New client
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<Filter>
          value={filter}
          onChange={setFilter}
          segments={[
            { value: "all", label: "All", count: counts.all },
            { value: "key", label: "Key", count: counts.key },
            { value: "growth", label: "Growth", count: counts.growth },
            { value: "prospect", label: "Prospects", count: counts.prospect },
          ]}
        />
        <span className="text-sm text-ink-3">
          <span className="tabular font-semibold text-ink">{money(totalMrr)}</span> recurring / mo
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <ClientCard key={c.id} client={c} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No clients in this segment"
          description="Add your first client to start tracking the relationship, projects, and billing in one place."
          action={
            <Button variant="primary" onClick={() => openQuickAdd("client")}>
              Add a client
            </Button>
          }
        />
      )}
    </div>
  );
}
