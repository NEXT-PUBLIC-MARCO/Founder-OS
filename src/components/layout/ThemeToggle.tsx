import { Moon, Sun, Monitor } from "lucide-react";
import { useStore, type Theme } from "@/store/useStore";
import { cn } from "@/lib/cn";

const icon: Record<Theme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};
const nextLabel: Record<Theme, string> = {
  light: "Switch to dark",
  dark: "Match system",
  system: "Switch to light",
};

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useStore((s) => s.theme);
  const cycleTheme = useStore((s) => s.cycleTheme);
  const Icon = icon[theme];

  return (
    <button
      onClick={cycleTheme}
      title={nextLabel[theme]}
      aria-label={nextLabel[theme]}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink",
        className
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
    </button>
  );
}
