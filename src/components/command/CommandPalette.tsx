import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  CornerDownLeft,
  Plus,
  Moon,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Monogram } from "@/components/ui/Monogram";
import { navItems } from "@/components/layout/nav";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/cn";
import type { Hue } from "@/data/types";

interface Cmd {
  id: string;
  label: string;
  group: string;
  keywords?: string;
  icon?: LucideIcon;
  hue?: Hue;
  monogram?: string;
  hint?: string;
  run: () => void;
}

export function CommandPalette() {
  const open = useStore((s) => s.commandOpen);
  const close = useStore((s) => s.closeCommand);
  const openQuickAdd = useStore((s) => s.openQuickAdd);
  const openDrawer = useStore((s) => s.openDrawer);
  const cycleTheme = useStore((s) => s.cycleTheme);
  const ws = useStore((s) => s.ws);
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo<Cmd[]>(() => {
    const go = (to: string) => () => {
      navigate(to);
      close();
    };
    const list: Cmd[] = [
      {
        id: "qa-task",
        label: "New task",
        group: "Quick add",
        icon: Plus,
        hint: "T",
        keywords: "create todo",
        run: () => openQuickAdd("task"),
      },
      {
        id: "qa-lead",
        label: "New lead",
        group: "Quick add",
        icon: Plus,
        keywords: "deal pipeline opportunity",
        run: () => openQuickAdd("lead"),
      },
      {
        id: "qa-client",
        label: "New client",
        group: "Quick add",
        icon: Plus,
        keywords: "contact company",
        run: () => openQuickAdd("client"),
      },
      {
        id: "qa-invoice",
        label: "New invoice",
        group: "Quick add",
        icon: Plus,
        keywords: "bill money payment",
        run: () => openQuickAdd("invoice"),
      },
      ...navItems.map((n) => ({
        id: `nav-${n.to}`,
        label: `Go to ${n.label}`,
        group: "Navigate",
        icon: n.icon,
        keywords: n.label,
        run: go(n.to),
      })),
      {
        id: "theme",
        label: "Toggle theme",
        group: "Preferences",
        icon: Moon,
        keywords: "dark light mode appearance",
        run: () => {
          cycleTheme();
        },
      },
      ...ws.clients.map((c) => ({
        id: `client-${c.id}`,
        label: c.company,
        group: "Clients",
        monogram: c.company,
        hue: c.hue,
        hint: c.name,
        keywords: `${c.name} ${c.industry}`,
        run: () => openDrawer({ type: "client", id: c.id }),
      })),
      ...ws.projects.map((p) => ({
        id: `proj-${p.id}`,
        label: p.name,
        group: "Projects",
        monogram: p.name,
        hue: p.hue,
        keywords: "project delivery",
        run: () => openDrawer({ type: "project", id: p.id }),
      })),
      ...ws.leads
        .filter((l) => l.stage !== "lost")
        .map((l) => ({
          id: `lead-${l.id}`,
          label: l.company,
          group: "Pipeline",
          monogram: l.company,
          hue: l.hue,
          hint: l.contact,
          keywords: `${l.contact} deal`,
          run: () => openDrawer({ type: "lead", id: l.id }),
        })),
    ];
    return list;
  }, [ws, navigate, close, openQuickAdd, openDrawer, cycleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.group} ${c.keywords ?? ""}`.toLowerCase().includes(q)
    );
  }, [commands, query]);

  // Group while preserving order.
  const groups = useMemo(() => {
    const map = new Map<string, Cmd[]>();
    filtered.forEach((c) => {
      if (!map.has(c.group)) map.set(c.group, []);
      map.get(c.group)!.push(c);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
      if (filtered[active]?.group !== "Quick add") close();
    }
  };

  let runningIndex = -1;

  return (
    <Modal open={open} onClose={close} className="max-w-xl overflow-hidden p-0">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="h-4 w-4 shrink-0 text-ink-3" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search clients, projects, deals — or type a command"
          className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3"
        />
      </div>

      <div ref={listRef} className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="px-3 py-10 text-center text-sm text-ink-3">
            No results for “{query}”.
            <div className="mt-1 text-2xs">Try a client name, “invoice”, or “go to tasks”.</div>
          </div>
        ) : (
          groups.map(([group, items]) => (
            <div key={group} className="mb-1">
              <div className="px-3 pb-1 pt-2 text-2xs font-semibold uppercase tracking-wider text-ink-3">
                {group}
              </div>
              {items.map((cmd) => {
                runningIndex++;
                const idx = runningIndex;
                const isActive = idx === active;
                return (
                  <button
                    key={cmd.id}
                    data-idx={idx}
                    onMouseMove={() => setActive(idx)}
                    onClick={() => {
                      cmd.run();
                      if (cmd.group !== "Quick add") close();
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      isActive ? "bg-surface-2 text-ink" : "text-ink-2"
                    )}
                  >
                    {cmd.monogram ? (
                      <Monogram name={cmd.monogram} hue={cmd.hue ?? "slate"} size="sm" />
                    ) : (
                      <span
                        className={cn(
                          "grid h-7 w-7 place-items-center rounded-lg",
                          isActive ? "bg-surface-3 text-accent" : "bg-surface-2 text-ink-3"
                        )}
                      >
                        {cmd.icon && <cmd.icon className="h-4 w-4" strokeWidth={1.9} />}
                      </span>
                    )}
                    <span className="flex-1 truncate">{cmd.label}</span>
                    {cmd.hint && (
                      <span className="truncate text-2xs text-ink-3">{cmd.hint}</span>
                    )}
                    {isActive &&
                      (cmd.group === "Navigate" ? (
                        <ArrowRight className="h-3.5 w-3.5 text-ink-3" />
                      ) : (
                        <CornerDownLeft className="h-3.5 w-3.5 text-ink-3" />
                      ))}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-2xs text-ink-3">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd">↵</kbd>
            select
          </span>
        </div>
        <span className="flex items-center gap-1">
          <kbd className="kbd">esc</kbd> close
        </span>
      </div>
    </Modal>
  );
}
