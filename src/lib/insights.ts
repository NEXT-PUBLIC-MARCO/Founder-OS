import type { Workspace } from "@/data/types";
import { scoreProject } from "./health";

/** Headline numbers for the dashboard, derived from raw workspace data. */
export function getMetrics(ws: Workspace) {
  const rev = ws.revenue;
  const thisMonth = rev[rev.length - 1];
  const lastMonth = rev[rev.length - 2];
  const revenueDelta = lastMonth
    ? ((thisMonth.revenue - lastMonth.revenue) / lastMonth.revenue) * 100
    : 0;
  const attainment = (thisMonth.revenue / thisMonth.target) * 100;

  const openStages = new Set(["new", "qualified", "proposal", "negotiation"]);
  const openLeads = ws.leads.filter((l) => openStages.has(l.stage));
  const weightedPipeline = openLeads.reduce(
    (sum, l) => sum + (l.value * l.probability) / 100,
    0
  );
  const pipelineValue = openLeads.reduce((sum, l) => sum + l.value, 0);

  const outstanding = ws.invoices
    .filter((i) => i.status === "sent" || i.status === "overdue" || i.status === "partial")
    .reduce((sum, i) => sum + i.amount, 0);
  const overdue = ws.invoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + i.amount, 0);

  const activeProjects = ws.projects.filter((p) => p.status !== "shipped");
  const atRisk = activeProjects.filter((p) => {
    const band = scoreProject(p).band;
    return band === "at_risk" || band === "critical";
  });

  const openTasks = ws.tasks.filter((t) => t.status !== "done");
  const dueToday = openTasks.filter((t) => t.dueInDays !== null && t.dueInDays <= 0);
  const focusMinutes = dueToday.reduce((s, t) => s + t.effort, 0);

  return {
    thisMonth,
    revenueDelta,
    attainment,
    weightedPipeline,
    pipelineValue,
    openLeads: openLeads.length,
    outstanding,
    overdue,
    activeProjects: activeProjects.length,
    atRisk: atRisk.length,
    openTasks: openTasks.length,
    dueToday: dueToday.length,
    focusMinutes,
  };
}

export type ActionSeverity = "critical" | "warning" | "opportunity";

export interface NextAction {
  id: string;
  title: string;
  reason: string;
  severity: ActionSeverity;
  cta: string;
  to: string;
}

/**
 * The "what should I do right now?" engine. Each candidate carries a weight;
 * we surface the heaviest few. This is the product's point of view — it doesn't
 * just store data, it has an opinion about where attention should go.
 */
export function getNextActions(ws: Workspace, limit = 4): NextAction[] {
  const candidates: (NextAction & { weight: number })[] = [];

  // Overdue invoices — cash first.
  for (const inv of ws.invoices.filter((i) => i.status === "overdue")) {
    const client = ws.clients.find((c) => c.id === inv.clientId);
    candidates.push({
      id: `inv-${inv.id}`,
      title: `Chase ${client?.company ?? "client"} on invoice ${inv.number}`,
      reason: `${Math.abs(inv.dueInDays)} days overdue · $${inv.amount.toLocaleString()}`,
      severity: "critical",
      cta: "Open invoices",
      to: "/invoices",
      weight: 100 + Math.abs(inv.dueInDays) + inv.amount / 1000,
    });
  }

  // Blocked / critical projects.
  for (const p of ws.projects) {
    if (p.status === "shipped") continue;
    const h = scoreProject(p);
    if (h.band === "critical" || p.status === "blocked") {
      candidates.push({
        id: `proj-${p.id}`,
        title: `Unblock ${p.name}`,
        reason: h.reasons[0],
        severity: "critical",
        cta: "View project",
        to: "/projects",
        weight: 90 + (100 - h.score),
      });
    }
  }

  // Hot deals in negotiation — money on the table.
  for (const l of ws.leads.filter((d) => d.stage === "negotiation")) {
    candidates.push({
      id: `deal-${l.id}`,
      title: l.nextStep,
      reason: `${l.company} · $${(l.value / 1000).toFixed(0)}k at ${l.probability}%`,
      severity: "opportunity",
      cta: "Open pipeline",
      to: "/pipeline",
      weight: 70 + (l.value / 1000) * (l.probability / 100),
    });
  }

  // Proposals expiring soon.
  for (const pr of ws.proposals) {
    if (
      (pr.status === "sent" || pr.status === "viewed") &&
      pr.expiresInDays !== null &&
      pr.expiresInDays <= 12
    ) {
      candidates.push({
        id: `prop-${pr.id}`,
        title: `Follow up before "${pr.title}" expires`,
        reason: `Expires in ${pr.expiresInDays} days · viewed ${pr.views}×`,
        severity: "warning",
        cta: "Open proposals",
        to: "/proposals",
        weight: 60 + (12 - pr.expiresInDays) * 2 + pr.views,
      });
    }
  }

  // Key clients going quiet.
  for (const c of ws.clients) {
    if (c.tier === "key" && c.lastContactDays > 7) {
      candidates.push({
        id: `client-${c.id}`,
        title: `Check in with ${c.company}`,
        reason: `Key account · last contact ${c.lastContactDays} days ago`,
        severity: "warning",
        cta: "View client",
        to: "/clients",
        weight: 50 + c.lastContactDays,
      });
    }
  }

  return candidates
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
    .map(({ weight: _weight, ...rest }) => rest);
}
