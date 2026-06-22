import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { dueLabel, duration } from "@/lib/format";
import { useStore } from "@/store/useStore";
import { PRIORITY_META, KIND_META } from "./taskMeta";
import type { Task } from "@/data/types";

export function TaskRow({ task, showMeta = true }: { task: Task; showMeta?: boolean }) {
  const toggle = useStore((s) => s.toggleTask);
  const client = useStore((s) =>
    task.clientId ? s.ws.clients.find((c) => c.id === task.clientId) : undefined
  );
  const done = task.status === "done";
  const prio = PRIORITY_META[task.priority];
  const Kind = KIND_META[task.kind].icon;
  const overdue = !done && task.dueInDays !== null && task.dueInDays < 0;
  const dueSoon = !done && task.dueInDays !== null && task.dueInDays === 0;

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-surface-2",
        done && "opacity-55"
      )}
    >
      {/* priority spine */}
      <span className={cn("h-7 w-1 shrink-0 rounded-full", done ? "bg-line-strong" : prio.bar)} />

      <button
        onClick={() => toggle(task.id)}
        aria-pressed={done}
        aria-label={done ? "Mark as not done" : "Mark as done"}
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
          done
            ? "border-positive bg-positive text-white"
            : "border-line-strong text-transparent hover:border-accent"
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm text-ink", done && "line-through")}>{task.title}</p>
        {showMeta && (
          <div className="mt-0.5 flex items-center gap-2 text-2xs text-ink-3">
            <span className="inline-flex items-center gap-1">
              <Kind className="h-3 w-3" />
              {KIND_META[task.kind].label}
            </span>
            {client && <span className="truncate">· {client.company}</span>}
            <span>· {duration(task.effort)}</span>
          </div>
        )}
      </div>

      {task.dueInDays !== null && (
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 py-0.5 text-2xs font-medium",
            overdue
              ? "bg-critical-soft text-critical"
              : dueSoon
                ? "bg-warning-soft text-warning"
                : "text-ink-3"
          )}
        >
          {dueLabel(task.dueInDays)}
        </span>
      )}
    </div>
  );
}
