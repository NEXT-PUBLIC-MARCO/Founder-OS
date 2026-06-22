import {
  Banknote,
  FileText,
  Handshake,
  FolderKanban,
  CheckCircle2,
  StickyNote,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { timeAgo } from "@/lib/format";
import type { ActivityKind } from "@/data/types";
import { cn } from "@/lib/cn";

const kindMeta: Record<ActivityKind, { icon: LucideIcon; tone: string }> = {
  payment: { icon: Banknote, tone: "bg-positive-soft text-positive" },
  proposal: { icon: FileText, tone: "bg-accent-soft text-accent-ink" },
  deal: { icon: Handshake, tone: "bg-positive-soft text-positive" },
  project: { icon: FolderKanban, tone: "bg-warning-soft text-warning" },
  task: { icon: CheckCircle2, tone: "bg-info-soft text-info" },
  note: { icon: StickyNote, tone: "bg-surface-3 text-ink-2" },
  client: { icon: UserPlus, tone: "bg-info-soft text-info" },
};

/** Renders a message with one **bold** segment. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") ? (
          <span key={i} className="font-medium text-ink">
            {p.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export function ActivityFeed() {
  const activity = useStore((s) => s.ws.activity);

  return (
    <div className="card p-5">
      <div className="eyebrow mb-1">Activity</div>
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">Lately</h2>
      <ol className="relative space-y-1">
        <span className="absolute bottom-2 left-[15px] top-2 w-px bg-line" aria-hidden />
        {activity.map((a) => {
          const meta = kindMeta[a.kind];
          return (
            <li key={a.id} className="relative flex gap-3 py-1">
              <span
                className={cn(
                  "z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-surface",
                  meta.tone
                )}
              >
                <meta.icon className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <p className="text-sm leading-snug text-ink-2">
                  <RichText text={a.message} />
                </p>
                <span className="text-2xs text-ink-3">{timeAgo(a.minutesAgo)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
