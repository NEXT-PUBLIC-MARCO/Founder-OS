import type { Client, Invoice, Project } from "@/data/types";

/**
 * Health scoring. The point isn't the number — it's the *reasons*. Every score
 * carries the signals that produced it, so the founder knows what to fix, not
 * just that something is wrong.
 */

export type HealthBand = "thriving" | "steady" | "at_risk" | "critical";

export interface HealthResult {
  score: number;
  band: HealthBand;
  reasons: string[];
}

/** Parse the relative/ISO date strings used in the seed into "days from now". */
export function relativeDays(value: string): number {
  const inMatch = /^in (\d+) days?$/.exec(value);
  if (inMatch) return Number(inMatch[1]);
  const agoMatch = /^(\d+) days? ago$/.exec(value);
  if (agoMatch) return -Number(agoMatch[1]);
  if (value === "today") return 0;
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    const ms = parsed.getTime() - Date.now();
    return Math.round(ms / 86_400_000);
  }
  return 0;
}

export function bandFromScore(score: number): HealthBand {
  if (score >= 80) return "thriving";
  if (score >= 62) return "steady";
  if (score >= 42) return "at_risk";
  return "critical";
}

const FLAG_PENALTY: Record<string, { points: number; reason: string }> = {
  scope_creep: { points: 12, reason: "Scope is creeping beyond the SOW" },
  awaiting_client: { points: 14, reason: "Waiting on the client to respond" },
  tight_deadline: { points: 10, reason: "Deadline is tight for the work left" },
  unbilled_work: { points: 10, reason: "Delivered work hasn't been invoiced" },
  stalled: { points: 16, reason: "No movement — momentum has stalled" },
};

export function scoreProject(project: Project): HealthResult {
  if (project.status === "shipped") {
    return { score: 100, band: "thriving", reasons: ["Shipped and wrapped up"] };
  }

  let score = 100;
  const reasons: string[] = [];
  const due = relativeDays(project.dueDate);
  const remaining = 100 - project.progress;

  if (project.status === "blocked") {
    score -= 26;
    reasons.push("Project is blocked");
  }

  for (const flag of project.flags) {
    const penalty = FLAG_PENALTY[flag];
    if (penalty) {
      score -= penalty.points;
      reasons.push(penalty.reason);
    }
  }

  if (due < 0 && project.progress < 100) {
    score -= 24;
    reasons.push(`Past due by ${Math.abs(due)} days`);
  } else if (due <= 7 && remaining > 30) {
    score -= 16;
    reasons.push(`${remaining}% left with ${due} days to go`);
  }

  if (project.lastUpdateDays >= 7) {
    score -= 12;
    reasons.push(`No update in ${project.lastUpdateDays} days`);
  }

  // Billing lag: a lot of progress but little of it invoiced.
  const billedRatio = project.budget ? project.billed / project.budget : 0;
  if (project.progress > 50 && billedRatio < project.progress / 100 - 0.25) {
    score -= 8;
    reasons.push("Billing is lagging behind delivery");
  }

  score = Math.max(4, Math.min(100, Math.round(score)));
  if (reasons.length === 0) reasons.push("On track across every signal");
  return { score, band: bandFromScore(score), reasons };
}

/** A client's health blends recency of contact, payment behaviour, and tier. */
export function scoreClient(client: Client, invoices: Invoice[]): HealthResult {
  let score = 92;
  const reasons: string[] = [];
  const theirs = invoices.filter((i) => i.clientId === client.id);

  const overdue = theirs.filter((i) => i.status === "overdue");
  if (overdue.length) {
    score -= 22;
    reasons.push(`${overdue.length} overdue invoice${overdue.length > 1 ? "s" : ""}`);
  }

  if (client.lastContactDays > 21) {
    score -= 20;
    reasons.push(`Last contact ${client.lastContactDays} days ago`);
  } else if (client.lastContactDays > 14) {
    score -= 10;
    reasons.push("Going quiet — worth a check-in");
  } else if (client.lastContactDays <= 3) {
    reasons.push("Recently in touch");
  }

  if (client.tier === "key") score += 4;
  if (client.mrr > 0) {
    score += 3;
    reasons.push("Recurring revenue relationship");
  }

  score = Math.max(8, Math.min(100, Math.round(score)));
  if (reasons.length === 0) reasons.push("Healthy and active");
  return { score, band: bandFromScore(score), reasons };
}

export const BAND_LABEL: Record<HealthBand, string> = {
  thriving: "Thriving",
  steady: "Steady",
  at_risk: "At risk",
  critical: "Critical",
};
