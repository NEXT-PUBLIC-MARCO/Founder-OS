import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import { hueStyles } from "@/lib/hues";
import type { Hue } from "@/data/types";

const sizeMap = {
  sm: "h-7 w-7 text-2xs rounded-lg",
  md: "h-9 w-9 text-xs rounded-xl",
  lg: "h-11 w-11 text-sm rounded-xl",
  xl: "h-14 w-14 text-base rounded-2xl",
};

export function Monogram({
  name,
  hue,
  size = "md",
  solid = false,
  className,
}: {
  name: string;
  hue: Hue;
  size?: keyof typeof sizeMap;
  solid?: boolean;
  className?: string;
}) {
  const style = hueStyles[hue];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold tracking-tight",
        sizeMap[size],
        solid ? style.solid : style.soft,
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
