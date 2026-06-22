import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Empty states do real work in Founder OS: they orient a brand-new user and
 * reassure an experienced one that nothing is broken — there's just nothing to
 * do. Always pair the illustration-glyph with a verb-led next step.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-10" : "py-16",
        className
      )}
    >
      <div className="relative mb-4">
        <div className="absolute inset-0 -z-10 rounded-2xl bg-accent/10 blur-xl" />
        <div className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface-2 text-ink-3">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>
      <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-xs text-pretty text-sm text-ink-3">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
