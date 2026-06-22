/**
 * Founder OS — domain model.
 *
 * The model is intentionally small but expressive. Everything a solo founder
 * touches in a week — money in, work out, relationships — maps to one of these
 * six entities, plus an activity stream that ties them together.
 */

export type ID = string;

/** A stable accent used to render an entity's avatar/monogram. */
export type Hue =
  | "iris"
  | "blue"
  | "teal"
  | "green"
  | "amber"
  | "rose"
  | "violet"
  | "slate";

// ── Clients ──────────────────────────────────────────────────────────────
export type ClientTier = "key" | "growth" | "prospect";

export interface Client {
  id: ID;
  name: string;
  company: string;
  email: string;
  hue: Hue;
  tier: ClientTier;
  industry: string;
  location: string;
  /** Monthly recurring revenue, in whole currency units. 0 for project-only. */
  mrr: number;
  /** ISO date the relationship started. */
  since: string;
  tags: string[];
  /** Free-form relationship context shown in the drawer. */
  note?: string;
  /** Days since last meaningful touch — drives the relationship signal. */
  lastContactDays: number;
}

// ── Leads / pipeline ─────────────────────────────────────────────────────
export type DealStage =
  | "new"
  | "qualified"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export type LeadSource =
  | "referral"
  | "inbound"
  | "outbound"
  | "network"
  | "repeat";

export interface Lead {
  id: ID;
  company: string;
  contact: string;
  hue: Hue;
  /** Potential annual contract value. */
  value: number;
  stage: DealStage;
  source: LeadSource;
  /** 0–100 close probability. */
  probability: number;
  /** The single most important thing to do next. */
  nextStep: string;
  /** ISO timestamp of the last interaction. */
  lastActivity: string;
  /** Days the deal has sat in its current stage. */
  ageDays: number;
  note?: string;
}

// ── Projects ─────────────────────────────────────────────────────────────
export type ProjectStatus =
  | "discovery"
  | "in_progress"
  | "review"
  | "blocked"
  | "shipped";

export interface Project {
  id: ID;
  name: string;
  clientId: ID;
  hue: Hue;
  status: ProjectStatus;
  /** 0–100 delivery progress. */
  progress: number;
  /** Total engagement value. */
  budget: number;
  /** Amount invoiced against the engagement so far. */
  billed: number;
  startDate: string;
  dueDate: string;
  tasksTotal: number;
  tasksDone: number;
  /** Days until (positive) or past (negative) the due date is derived at runtime. */
  lastUpdateDays: number;
  /** Hand-set risk flags that feed the health score. */
  flags: ProjectFlag[];
}

export type ProjectFlag =
  | "scope_creep"
  | "awaiting_client"
  | "tight_deadline"
  | "unbilled_work"
  | "stalled";

// ── Proposals ────────────────────────────────────────────────────────────
export type ProposalStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "accepted"
  | "declined"
  | "expired";

export interface Proposal {
  id: ID;
  title: string;
  clientId: ID;
  value: number;
  status: ProposalStatus;
  sentDaysAgo: number | null;
  /** Days until expiry; negative means already expired. */
  expiresInDays: number | null;
  views: number;
}

// ── Invoices ─────────────────────────────────────────────────────────────
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "partial";

export interface Invoice {
  id: ID;
  number: string;
  clientId: ID;
  amount: number;
  status: InvoiceStatus;
  issuedDaysAgo: number;
  /** Days until due; negative means overdue by that many days. */
  dueInDays: number;
  paidDaysAgo: number | null;
}

// ── Tasks ────────────────────────────────────────────────────────────────
export type TaskPriority = "urgent" | "high" | "medium" | "low";
export type TaskStatus = "todo" | "doing" | "done";
export type TaskKind = "build" | "design" | "call" | "follow_up" | "admin" | "finance";

export interface Task {
  id: ID;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  kind: TaskKind;
  /** Days until due; negative means overdue. null means no date. */
  dueInDays: number | null;
  /** Minutes of estimated effort. */
  effort: number;
  projectId?: ID;
  clientId?: ID;
}

// ── Activity ─────────────────────────────────────────────────────────────
export type ActivityKind =
  | "payment"
  | "proposal"
  | "deal"
  | "project"
  | "task"
  | "note"
  | "client";

export interface Activity {
  id: ID;
  kind: ActivityKind;
  /** Rendered as the timeline line; supports a single **bold** segment. */
  message: string;
  minutesAgo: number;
  clientId?: ID;
}

// ── Time series ──────────────────────────────────────────────────────────
export interface RevenuePoint {
  /** Short month label, e.g. "Jan". */
  month: string;
  /** Collected revenue. */
  revenue: number;
  /** Target for the month. */
  target: number;
  /** Weighted pipeline that existed that month. */
  pipeline: number;
}

export interface Workspace {
  founder: {
    name: string;
    handle: string;
    studio: string;
    hue: Hue;
  };
  currency: string;
  revenue: RevenuePoint[];
  clients: Client[];
  leads: Lead[];
  projects: Project[];
  proposals: Proposal[];
  invoices: Invoice[];
  tasks: Task[];
  activity: Activity[];
}
