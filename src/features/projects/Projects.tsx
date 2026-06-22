import { useMemo, useState } from "react";
import { FolderKanban, Flag } from "lucide-react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { HealthBadge } from "@/components/ui/HealthBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Monogram } from "@/components/ui/Monogram";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { scoreProject, relativeDays } from "@/lib/health";
import { moneyCompact, dueLabel } from "@/lib/format";
import type { Project, ProjectStatus } from "@/data/types";

type Filter = "active" | "at_risk" | "shipped" | "all";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  discovery: "Discovery",
  in_progress: "In progress",
  review: "In review",
  blocked: "Blocked",
  shipped: "Shipped",
};

function ProjectCard({ project }: { project: Project }) {
  const client = useStore((s) => s.ws.clients.find((c) => c.id === project.clientId));
  const openDrawer = useStore((s) => s.openDrawer);
  const health = scoreProject(project);
  const due = relativeDays(project.dueDate);

  return (
    <button
      onClick={() => openDrawer({ type: "project", id: project.id })}
      className="card-interactive flex flex-col p-4 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Monogram name={project.name} hue={project.hue} size="md" />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-ink">{project.name}</h3>
            <p className="truncate text-2xs text-ink-3">{client?.company}</p>
          </div>
        </div>
        <HealthBadge band={health.band} score={health.score} showScore={false} />
      </div>

      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-2xs">
          <span className="text-ink-3">
            {project.tasksDone}/{project.tasksTotal} tasks
          </span>
          <span className="tabular font-medium text-ink-2">{project.progress}%</span>
        </div>
        <ProgressBar
          value={project.progress}
          tone={health.band === "critical" ? "critical" : health.band === "at_risk" ? "warning" : "accent"}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge tone="neutral">{STATUS_LABEL[project.status]}</Badge>
        <div className="flex items-center gap-2">
          {project.flags.length > 0 && (
            <span className="inline-flex items-center gap-1 text-2xs text-warning">
              <Flag className="h-3 w-3" />
              {project.flags.length}
            </span>
          )}
          {project.status !== "shipped" && (
            <span
              className={`text-2xs font-medium ${
                due < 0 ? "text-critical" : due <= 7 ? "text-warning" : "text-ink-3"
              }`}
            >
              {dueLabel(due)}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 border-t border-line pt-3 text-2xs text-ink-3">
        <span className="tabular font-medium text-ink-2">{moneyCompact(project.billed)}</span> billed
        of <span className="tabular">{moneyCompact(project.budget)}</span>
      </div>
    </button>
  );
}

export function Projects() {
  const ws = useStore((s) => s.ws);
  const [filter, setFilter] = useState<Filter>("active");

  const counts = useMemo(() => {
    const active = ws.projects.filter((p) => p.status !== "shipped");
    const atRisk = active.filter((p) => ["at_risk", "critical"].includes(scoreProject(p).band));
    const shipped = ws.projects.filter((p) => p.status === "shipped");
    return { active: active.length, atRisk: atRisk.length, shipped: shipped.length, all: ws.projects.length };
  }, [ws.projects]);

  const filtered = ws.projects.filter((p) => {
    if (filter === "all") return true;
    if (filter === "shipped") return p.status === "shipped";
    if (filter === "active") return p.status !== "shipped";
    return p.status !== "shipped" && ["at_risk", "critical"].includes(scoreProject(p).band);
  });

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Delivery at a glance. Health scores blend timeline, momentum, scope, and billing so risk surfaces before it becomes a fire."
        action={
          <SegmentedControl<Filter>
            value={filter}
            onChange={setFilter}
            segments={[
              { value: "active", label: "Active", count: counts.active },
              { value: "at_risk", label: "At risk", count: counts.atRisk },
              { value: "shipped", label: "Shipped", count: counts.shipped },
              { value: "all", label: "All", count: counts.all },
            ]}
          />
        }
      />

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderKanban}
          title={filter === "at_risk" ? "Nothing at risk — well run" : "No projects here"}
          description={
            filter === "at_risk"
              ? "Every active project is tracking steady or better. This is what a calm week looks like."
              : "Projects you take on will appear here with live health scoring."
          }
        />
      )}
    </div>
  );
}
