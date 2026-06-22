import { useNavigate } from "react-router-dom";
import {
  Mail,
  MapPin,
  Building2,
  CalendarClock,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Monogram } from "@/components/ui/Monogram";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HealthBadge } from "@/components/ui/HealthBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useStore } from "@/store/useStore";
import { scoreClient, scoreProject, relativeDays } from "@/lib/health";
import { money, moneyCompact, dueLabel } from "@/lib/format";
import { STAGE_META } from "@/features/pipeline/stageMeta";

function Row({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-ink-2">
      <Icon className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={1.8} />
      <span className="truncate">{children}</span>
    </div>
  );
}

function ReasonList({ reasons }: { reasons: string[] }) {
  return (
    <ul className="space-y-1.5">
      {reasons.map((r, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-ink-2">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" />
          <span>{r}</span>
        </li>
      ))}
    </ul>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line px-6 py-5">
      <h3 className="eyebrow mb-3">{title}</h3>
      {children}
    </section>
  );
}

export function EntityDrawer() {
  const drawer = useStore((s) => s.drawer);
  const close = useStore((s) => s.closeDrawer);
  const ws = useStore((s) => s.ws);
  const navigate = useNavigate();

  const open = drawer !== null;
  const go = (to: string) => {
    close();
    navigate(to);
  };

  let body: React.ReactNode = null;

  if (drawer?.type === "client") {
    const c = ws.clients.find((x) => x.id === drawer.id);
    if (c) {
      const health = scoreClient(c, ws.invoices);
      const projects = ws.projects.filter((p) => p.clientId === c.id);
      const invoices = ws.invoices.filter((i) => i.clientId === c.id);
      body = (
        <>
          <header className="flex items-start gap-4 px-6 pb-5 pt-6">
            <Monogram name={c.company} hue={c.hue} size="xl" />
            <div className="min-w-0 flex-1 pr-8">
              <h2 className="font-display text-xl font-semibold text-ink">{c.company}</h2>
              <p className="text-sm text-ink-3">{c.name}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone={c.tier === "key" ? "accent" : "neutral"}>
                  {c.tier === "key" ? "Key account" : c.tier === "growth" ? "Growth" : "Prospect"}
                </Badge>
                <HealthBadge band={health.band} score={health.score} />
              </div>
            </div>
          </header>

          <Block title="Contact">
            <div className="space-y-2">
              <Row icon={Mail}>{c.email}</Row>
              <Row icon={Building2}>{c.industry}</Row>
              <Row icon={MapPin}>{c.location}</Row>
              <Row icon={CalendarClock}>
                Last contact {c.lastContactDays === 0 ? "today" : `${c.lastContactDays}d ago`}
                {c.mrr > 0 && ` · ${money(c.mrr)}/mo retainer`}
              </Row>
            </div>
          </Block>

          <Block title="Health signals">
            <ReasonList reasons={health.reasons} />
          </Block>

          {c.note && (
            <Block title="Relationship notes">
              <p className="text-sm leading-relaxed text-ink-2">{c.note}</p>
            </Block>
          )}

          {projects.length > 0 && (
            <Block title={`Projects · ${projects.length}`}>
              <div className="space-y-2">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => useStore.getState().openDrawer({ type: "project", id: p.id })}
                    className="flex w-full items-center justify-between rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-left transition-colors hover:border-line-strong"
                  >
                    <span className="truncate text-sm text-ink">{p.name}</span>
                    <span className="tabular text-2xs text-ink-3">{p.progress}%</span>
                  </button>
                ))}
              </div>
            </Block>
          )}

          {invoices.length > 0 && (
            <Block title="Billing">
              <div className="space-y-2">
                {invoices.map((i) => (
                  <div key={i.id} className="flex items-center justify-between text-sm">
                    <span className="font-mono text-2xs text-ink-3">{i.number}</span>
                    <span className="tabular text-ink-2">{money(i.amount)}</span>
                    <Badge tone={i.status === "overdue" ? "critical" : i.status === "paid" ? "positive" : "neutral"}>
                      {i.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Block>
          )}

          <div className="flex gap-2 px-6 py-5">
            <Button variant="primary" className="flex-1" onClick={() => go("/projects")}>
              View work
            </Button>
            <Button variant="secondary" onClick={() => go("/invoices")}>
              Billing
            </Button>
          </div>
        </>
      );
    }
  }

  if (drawer?.type === "project") {
    const p = ws.projects.find((x) => x.id === drawer.id);
    if (p) {
      const client = ws.clients.find((c) => c.id === p.clientId);
      const health = scoreProject(p);
      const due = relativeDays(p.dueDate);
      body = (
        <>
          <header className="px-6 pb-5 pt-6">
            <div className="mb-3 flex items-center gap-2">
              <Monogram name={p.name} hue={p.hue} size="md" />
              {client && (
                <button
                  onClick={() => useStore.getState().openDrawer({ type: "client", id: client.id })}
                  className="text-sm text-ink-3 hover:text-ink"
                >
                  {client.company}
                </button>
              )}
            </div>
            <h2 className="font-display text-xl font-semibold text-ink">{p.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <HealthBadge band={health.band} score={health.score} />
              <Badge dot tone={due < 0 ? "critical" : due <= 7 ? "warning" : "neutral"}>
                Due {dueLabel(due)}
              </Badge>
            </div>
          </header>

          <Block title="Delivery">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-sm text-ink-2">{p.tasksDone} of {p.tasksTotal} tasks done</span>
              <span className="tabular text-sm font-semibold text-ink">{p.progress}%</span>
            </div>
            <ProgressBar value={p.progress} tone={health.band === "critical" ? "critical" : "accent"} />
          </Block>

          <Block title="Money">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xs text-ink-3">Budget</div>
                <div className="tabular font-display text-lg font-semibold text-ink">{moneyCompact(p.budget)}</div>
              </div>
              <div>
                <div className="text-2xs text-ink-3">Billed</div>
                <div className="tabular font-display text-lg font-semibold text-ink">{moneyCompact(p.billed)}</div>
              </div>
            </div>
            <ProgressBar value={(p.billed / p.budget) * 100} tone="positive" className="mt-3" />
          </Block>

          <Block title="What the score is telling you">
            <ReasonList reasons={health.reasons} />
          </Block>

          <div className="px-6 py-5">
            <Button variant="primary" className="w-full" onClick={() => go("/tasks")}>
              See related tasks
            </Button>
          </div>
        </>
      );
    }
  }

  if (drawer?.type === "lead") {
    const l = ws.leads.find((x) => x.id === drawer.id);
    if (l) {
      const meta = STAGE_META[l.stage];
      body = (
        <>
          <header className="flex items-start gap-4 px-6 pb-5 pt-6">
            <Monogram name={l.company} hue={l.hue} size="xl" />
            <div className="min-w-0 flex-1 pr-8">
              <h2 className="font-display text-xl font-semibold text-ink">{l.company}</h2>
              <p className="text-sm text-ink-3">{l.contact}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge dot tone={meta.tone}>{meta.label}</Badge>
                <Badge tone="neutral">{l.probability}% to close</Badge>
              </div>
            </div>
          </header>

          <Block title="Deal">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-2">Potential value</span>
              <span className="tabular font-display text-2xl font-semibold text-ink">{money(l.value)}</span>
            </div>
            <ProgressBar value={l.probability} className="mt-3" />
            <div className="mt-2 flex justify-between text-2xs text-ink-3">
              <span>Source: {l.source}</span>
              <span>{l.ageDays}d in stage</span>
            </div>
          </Block>

          <Block title="Next step">
            <div className="flex items-start gap-2.5 rounded-xl border border-accent/30 bg-accent-soft/60 p-3">
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <p className="text-sm font-medium text-ink">{l.nextStep}</p>
            </div>
          </Block>

          {l.note && (
            <Block title="Notes">
              <p className="text-sm leading-relaxed text-ink-2">{l.note}</p>
            </Block>
          )}

          <div className="px-6 py-5">
            <Button variant="primary" className="w-full" onClick={() => go("/pipeline")}>
              Open in pipeline
            </Button>
          </div>
        </>
      );
    }
  }

  return (
    <Drawer open={open} onClose={close}>
      {body}
    </Drawer>
  );
}
