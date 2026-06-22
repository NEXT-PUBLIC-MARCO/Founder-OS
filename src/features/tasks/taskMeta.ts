import {
  Hammer,
  PenTool,
  Phone,
  CornerUpRight,
  Receipt,
  FileCog,
  type LucideIcon,
} from "lucide-react";
import type { TaskKind, TaskPriority } from "@/data/types";

type Tone = "neutral" | "accent" | "positive" | "warning" | "critical" | "info";

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; tone: Tone; bar: string; rank: number }
> = {
  urgent: { label: "Urgent", tone: "critical", bar: "bg-critical", rank: 0 },
  high: { label: "High", tone: "warning", bar: "bg-warning", rank: 1 },
  medium: { label: "Medium", tone: "info", bar: "bg-info", rank: 2 },
  low: { label: "Low", tone: "neutral", bar: "bg-ink-3", rank: 3 },
};

export const KIND_META: Record<TaskKind, { label: string; icon: LucideIcon }> = {
  build: { label: "Build", icon: Hammer },
  design: { label: "Design", icon: PenTool },
  call: { label: "Call", icon: Phone },
  follow_up: { label: "Follow up", icon: CornerUpRight },
  finance: { label: "Finance", icon: Receipt },
  admin: { label: "Admin", icon: FileCog },
};
