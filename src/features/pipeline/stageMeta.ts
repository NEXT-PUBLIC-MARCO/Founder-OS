import type { DealStage } from "@/data/types";

type Tone = "neutral" | "accent" | "positive" | "warning" | "critical" | "info";

export const STAGE_META: Record<
  DealStage,
  { label: string; tone: Tone; dot: string }
> = {
  new: { label: "New", tone: "neutral", dot: "bg-ink-3" },
  qualified: { label: "Qualified", tone: "info", dot: "bg-info" },
  proposal: { label: "Proposal", tone: "accent", dot: "bg-accent" },
  negotiation: { label: "Negotiation", tone: "warning", dot: "bg-warning" },
  won: { label: "Won", tone: "positive", dot: "bg-positive" },
  lost: { label: "Lost", tone: "critical", dot: "bg-critical" },
};

/** The ordered stages that make up the active funnel (excludes won/lost). */
export const PIPELINE_STAGES: DealStage[] = [
  "new",
  "qualified",
  "proposal",
  "negotiation",
];

export const ALL_STAGES: DealStage[] = [...PIPELINE_STAGES, "won", "lost"];
