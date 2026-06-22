import { Menu, Search, Plus } from "lucide-react";
import { useStore } from "@/store/useStore";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const openCommand = useStore((s) => s.openCommand);
  const openQuickAdd = useStore((s) => s.openQuickAdd);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={onMenu}
        aria-label="Open navigation"
        className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 hover:bg-surface-2 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Command / search trigger */}
      <button
        onClick={openCommand}
        className="group flex h-9 max-w-md flex-1 items-center gap-2.5 rounded-lg border border-line bg-surface-2/70 px-3 text-sm text-ink-3 transition-colors hover:border-line-strong hover:bg-surface-2"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search or jump to…</span>
        <span className="hidden items-center gap-1 sm:flex">
          <kbd className="kbd">⌘</kbd>
          <kbd className="kbd">K</kbd>
        </span>
      </button>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Button
          size="icon"
          variant="primary"
          className="sm:hidden"
          onClick={() => openQuickAdd()}
          aria-label="Quick add"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
