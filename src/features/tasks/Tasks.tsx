import { useMemo, useState } from "react";
import { ListChecks, Plus, Search, SearchX, PartyPopper } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { TaskRow } from "./TaskRow";
import { PRIORITY_META } from "./taskMeta";
import type { Task } from "@/data/types";

type Filter = "open" | "today" | "overdue" | "done";

const BUCKETS: { key: string; label: string; test: (t: Task) => boolean }[] = [
  { key: "overdue", label: "Overdue", test: (t) => t.dueInDays !== null && t.dueInDays < 0 },
  { key: "today", label: "Today", test: (t) => t.dueInDays === 0 },
  { key: "soon", label: "This week", test: (t) => t.dueInDays !== null && t.dueInDays > 0 && t.dueInDays <= 7 },
  { key: "later", label: "Later", test: (t) => t.dueInDays !== null && t.dueInDays > 7 },
  { key: "someday", label: "No date", test: (t) => t.dueInDays === null },
];

export function Tasks() {
  const ws = useStore((s) => s.ws);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const [filter, setFilter] = useState<Filter>("open");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const open = ws.tasks.filter((t) => t.status !== "done");
    return {
      open: open.length,
      today: open.filter((t) => t.dueInDays !== null && t.dueInDays <= 0).length,
      overdue: open.filter((t) => t.dueInDays !== null && t.dueInDays < 0).length,
      done: ws.tasks.filter((t) => t.status === "done").length,
    };
  }, [ws.tasks]);

  const matches = (t: Task) =>
    !query.trim() || t.title.toLowerCase().includes(query.trim().toLowerCase());

  const visible = ws.tasks.filter((t) => {
    if (!matches(t)) return false;
    if (filter === "done") return t.status === "done";
    if (t.status === "done") return false;
    if (filter === "today") return t.dueInDays !== null && t.dueInDays <= 0;
    if (filter === "overdue") return t.dueInDays !== null && t.dueInDays < 0;
    return true;
  });

  const buckets =
    filter === "done"
      ? [{ key: "done", label: "Completed", items: visible }]
      : BUCKETS.map((b) => ({
          ...b,
          items: visible
            .filter((t) => b.test(t))
            .sort((a, z) => PRIORITY_META[a.priority].rank - PRIORITY_META[z.priority].rank),
        })).filter((b) => b.items.length > 0);

  const noResults = query.trim() && visible.length === 0;
  const allClear = !query.trim() && visible.length === 0;

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="One prioritized list across every client and project. The hardest, most overdue work floats to the top."
        action={
          <Button variant="primary" onClick={() => openQuickAdd("task")}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl<Filter>
          value={filter}
          onChange={setFilter}
          segments={[
            { value: "open", label: "Open", count: counts.open },
            { value: "today", label: "Today", count: counts.today },
            { value: "overdue", label: "Overdue", count: counts.overdue },
            { value: "done", label: "Done", count: counts.done },
          ]}
        />
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tasks…"
            className="h-9 pl-9"
          />
        </div>
      </div>

      {noResults ? (
        <EmptyState
          icon={SearchX}
          title={`No tasks match “${query}”`}
          description="Try a different word, or clear the filter to see everything on your plate."
          action={
            <Button variant="secondary" onClick={() => setQuery("")}>
              Clear filter
            </Button>
          }
        />
      ) : allClear ? (
        <EmptyState
          icon={filter === "done" ? ListChecks : PartyPopper}
          title={filter === "done" ? "Nothing completed yet" : "Nothing on your plate"}
          description={
            filter === "done"
              ? "Tasks you finish will be collected here so you can see what you shipped."
              : "You're clear for this view. Add a task or enjoy the quiet."
          }
          action={
            filter !== "done" && (
              <Button variant="primary" onClick={() => openQuickAdd("task")}>
                Add a task
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-6">
          {buckets.map((b) => (
            <section key={b.key}>
              <h2 className="mb-1.5 flex items-center gap-2 px-2.5 text-xs font-semibold text-ink-2">
                {b.label}
                <span className="tabular text-ink-3">{b.items.length}</span>
              </h2>
              <div className="card divide-y divide-line/60 p-1">
                {b.items.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
