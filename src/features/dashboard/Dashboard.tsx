import { useNavigate } from "react-router-dom";
import {
  Wallet,
  GitBranch,
  Receipt,
  FolderKanban,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { getMetrics } from "@/lib/insights";
import { money, moneyCompact, delta, percent } from "@/lib/format";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import { AreaChart } from "@/components/charts/AreaChart";
import { Gauge } from "@/components/charts/Gauge";
import { NextActions } from "./NextActions";
import { ActivityFeed } from "./ActivityFeed";
import { TaskRow } from "@/features/tasks/TaskRow";
import { PIPELINE_STAGES, STAGE_META } from "@/features/pipeline/stageMeta";
import { PRIORITY_META } from "@/features/tasks/taskMeta";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const today = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export function Dashboard() {
  const ws = useStore((s) => s.ws);
  const navigate = useNavigate();
  const m = getMetrics(ws);

  const revSpark = ws.revenue.slice(-8).map((r) => r.revenue);
  const pipeSpark = ws.revenue.slice(-8).map((r) => r.pipeline);
  const attainmentTone =
    m.attainment >= 100 ? "positive" : m.attainment >= 80 ? "accent" : "warning";

  // Focus = open tasks due today or overdue, hardest first.
  const focus = ws.tasks
    .filter((t) => t.status !== "done" && t.dueInDays !== null && t.dueInDays <= 0)
    .sort((a, b) => PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank);

  // Pipeline by stage for the snapshot bars.
  const openLeads = ws.leads.filter((l) => PIPELINE_STAGES.includes(l.stage));
  const byStage = PIPELINE_STAGES.map((stage) => {
    const leads = openLeads.filter((l) => l.stage === stage);
    return {
      stage,
      count: leads.length,
      value: leads.reduce((s, l) => s + l.value, 0),
    };
  });
  const maxStageValue = Math.max(1, ...byStage.map((s) => s.value));

  return (
    <div className="space-y-6">
      {/* ── Hero greeting ──────────────────────────────────── */}
      <section className="field card relative overflow-hidden p-6 sm:p-7">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-ink-3">{today}</p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[30px]">
              {greeting()}, {ws.founder.name.split(" ")[0]}.
            </h1>
            <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-ink-2">
              {focus.length > 0 ? (
                <>
                  You have{" "}
                  <span className="font-semibold text-ink">{focus.length} things</span> that
                  need you today
                  {m.overdue > 0 && (
                    <>
                      , and <span className="font-semibold text-critical">{money(m.overdue)}</span>{" "}
                      is sitting overdue
                    </>
                  )}
                  . Here's where your attention goes furthest.
                </>
              ) : (
                "Nothing is on fire. A clear runway for the work that actually moves the needle."
              )}
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate("/tasks")}>
            Plan my day
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* ── KPI row ────────────────────────────────────────── */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Revenue this month"
          value={money(m.thisMonth.revenue)}
          delta={delta(m.revenueDelta)}
          deltaDirection={m.revenueDelta >= 0 ? "up" : "down"}
          spark={revSpark}
          sparkTone="accent"
          icon={Wallet}
        />
        <StatCard
          label="Weighted pipeline"
          value={moneyCompact(m.weightedPipeline)}
          footer={`${m.openLeads} open deals · ${moneyCompact(m.pipelineValue)} unweighted`}
          spark={pipeSpark}
          sparkTone="positive"
          icon={GitBranch}
          onClick={() => navigate("/pipeline")}
        />
        <StatCard
          label="Outstanding"
          value={money(m.outstanding)}
          footer={
            m.overdue > 0 ? `${money(m.overdue)} overdue` : "Nothing overdue — nice"
          }
          icon={Receipt}
          delta={m.overdue > 0 ? "overdue" : undefined}
          deltaDirection={m.overdue > 0 ? "down" : undefined}
          onClick={() => navigate("/invoices")}
        />
        <StatCard
          label="Active projects"
          value={String(m.activeProjects)}
          footer={
            m.atRisk > 0 ? `${m.atRisk} need attention` : "All healthy"
          }
          icon={FolderKanban}
          delta={m.atRisk > 0 ? `${m.atRisk} at risk` : undefined}
          deltaDirection={m.atRisk > 0 ? "down" : "flat"}
          onClick={() => navigate("/projects")}
        />
      </section>

      {/* ── Main grid ──────────────────────────────────────── */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Revenue */}
        <div className="card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="eyebrow mb-1">Revenue vs target</div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Trailing 12 months
              </h2>
              <p className="mt-0.5 text-sm text-ink-3">
                Solid line is collected revenue · dashed is your monthly target.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xs text-ink-3">This month</div>
                <div className="tabular font-display text-lg font-semibold text-ink">
                  {percent(m.attainment)}
                </div>
                <div className="text-2xs text-ink-3">of target</div>
              </div>
              <Gauge
                value={m.attainment}
                size={92}
                label={percent(m.attainment, 0).replace("%", "")}
                tone={attainmentTone}
              />
            </div>
          </div>
          <div className="mt-2">
            <AreaChart
              data={ws.revenue.map((r) => ({
                label: r.month,
                value: r.revenue,
                target: r.target,
              }))}
            />
          </div>
        </div>

        {/* Next actions */}
        <div className="lg:col-span-4">
          <NextActions />
        </div>

        {/* Pipeline snapshot */}
        <div className="card p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="eyebrow mb-1">Pipeline</div>
              <h2 className="font-display text-lg font-semibold text-ink">
                {moneyCompact(m.pipelineValue)} in play
              </h2>
            </div>
            <Button size="sm" variant="ghost" onClick={() => navigate("/pipeline")}>
              Open
            </Button>
          </div>
          <div className="space-y-3">
            {byStage.map((s) => (
              <button
                key={s.stage}
                onClick={() => navigate("/pipeline")}
                className="group block w-full text-left"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-ink-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${STAGE_META[s.stage].dot}`} />
                    {STAGE_META[s.stage].label}
                    <span className="text-ink-3">· {s.count}</span>
                  </span>
                  <span className="tabular font-medium text-ink">{moneyCompact(s.value)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className={`h-full rounded-full ${STAGE_META[s.stage].dot} transition-all duration-700 ease-spring`}
                    style={{ width: `${(s.value / maxStageValue) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Focus today */}
        <div className="card flex flex-col p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="eyebrow mb-1">Focus today</div>
              <h2 className="font-display text-lg font-semibold text-ink">
                {focus.length > 0 ? `${focus.length} to clear` : "Inbox zero"}
              </h2>
            </div>
            {focus.length > 0 && (
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-2xs text-ink-2">
                ~{Math.round(m.focusMinutes / 60)}h of work
              </span>
            )}
          </div>
          {focus.length > 0 ? (
            <div className="-mx-2.5 flex-1 space-y-0.5">
              {focus.slice(0, 5).map((t) => (
                <TaskRow key={t.id} task={t} showMeta={false} />
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <span className="mb-2 grid h-10 w-10 place-items-center rounded-full bg-positive-soft text-positive">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <p className="text-sm text-ink-2">Everything for today is done.</p>
            </div>
          )}
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => navigate("/tasks")}>
            View all tasks
          </Button>
        </div>

        {/* Activity */}
        <div className="lg:col-span-4">
          <ActivityFeed />
        </div>
      </section>

      <p className="flex items-center justify-center gap-1.5 pt-2 text-center text-2xs text-ink-3">
        <Sparkles className="h-3 w-3" />
        Everything you see is seeded demo data — explore freely, nothing breaks.
      </p>
    </div>
  );
}
