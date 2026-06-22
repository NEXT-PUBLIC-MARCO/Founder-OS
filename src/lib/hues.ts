import type { Hue } from "@/data/types";

/**
 * Each entity carries a stable hue so a client reads the same everywhere —
 * monogram, pipeline card, timeline dot. Kept as a fixed map (not arbitrary
 * Tailwind interpolation) so the JIT compiler always sees the classes.
 */
export const hueStyles: Record<Hue, { soft: string; solid: string; dot: string }> = {
  iris: {
    soft: "bg-accent-soft text-accent-ink",
    solid: "bg-accent text-white",
    dot: "bg-accent",
  },
  blue: {
    soft: "bg-info-soft text-info",
    solid: "bg-info text-white",
    dot: "bg-info",
  },
  teal: {
    soft: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
    solid: "bg-teal-600 text-white",
    dot: "bg-teal-500",
  },
  green: {
    soft: "bg-positive-soft text-positive",
    solid: "bg-positive text-white",
    dot: "bg-positive",
  },
  amber: {
    soft: "bg-warning-soft text-warning",
    solid: "bg-warning text-white",
    dot: "bg-warning",
  },
  rose: {
    soft: "bg-critical-soft text-critical",
    solid: "bg-critical text-white",
    dot: "bg-critical",
  },
  violet: {
    soft: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    solid: "bg-violet-600 text-white",
    dot: "bg-violet-500",
  },
  slate: {
    soft: "bg-surface-3 text-ink-2",
    solid: "bg-ink-2 text-canvas",
    dot: "bg-ink-3",
  },
};
