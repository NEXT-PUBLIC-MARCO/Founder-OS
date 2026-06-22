import { NavLink } from "react-router-dom";
import { Command, Plus } from "lucide-react";
import { navItems } from "./nav";
import { useStore } from "@/store/useStore";
import { Monogram } from "@/components/ui/Monogram";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function useBadges() {
  const ws = useStore((s) => s.ws);
  return {
    pipeline: ws.leads.filter((l) =>
      ["new", "qualified", "proposal", "negotiation"].includes(l.stage)
    ).length,
    overdue: ws.invoices.filter((i) => i.status === "overdue").length,
    tasksDue: ws.tasks.filter(
      (t) => t.status !== "done" && t.dueInDays !== null && t.dueInDays <= 0
    ).length,
  };
}

export function Sidebar() {
  const founder = useStore((s) => s.ws.founder);
  const openCommand = useStore((s) => s.openCommand);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const badges = useBadges();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-line bg-surface/60">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 pb-2 pt-5">
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-accent text-white shadow-sm">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
            <path d="M7 17V7.5A.5.5 0 0 1 7.5 7H16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M7 12.5h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="leading-tight">
          <div className="font-display text-sm font-semibold text-ink">Founder OS</div>
          <div className="text-2xs text-ink-3">{founder.studio}</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex items-center gap-2 px-3 py-3">
        <Button
          size="sm"
          variant="primary"
          className="flex-1"
          onClick={() => openQuickAdd()}
        >
          <Plus className="h-4 w-4" />
          Quick add
        </Button>
        <Button size="icon" variant="secondary" onClick={openCommand} title="Command palette (⌘K)">
          <Command className="h-4 w-4" />
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {navItems.map((item) => {
          const count = item.badge ? badges[item.badge] : 0;
          const showBadge = item.badge && count > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-surface-2 text-ink shadow-xs"
                    : "text-ink-2 hover:bg-surface-2/60 hover:text-ink"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive ? "text-accent" : "text-ink-3 group-hover:text-ink-2"
                    )}
                    strokeWidth={1.9}
                  />
                  <span className="flex-1">{item.label}</span>
                  {showBadge && (
                    <span
                      className={cn(
                        "tabular grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-2xs font-semibold",
                        item.badge === "overdue"
                          ? "bg-critical-soft text-critical"
                          : "bg-surface-3 text-ink-2"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / profile */}
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <Monogram name={founder.name} hue={founder.hue} size="md" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-medium text-ink">{founder.name}</div>
            <div className="truncate text-2xs text-ink-3">@{founder.handle}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
