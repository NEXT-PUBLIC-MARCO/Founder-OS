/** Formatting helpers — money, time, and the small human touches. */

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** $24,600 */
export function money(value: number): string {
  return USD.format(value);
}

/** $24.6k — compact, for tight chart axes and chips. */
export function moneyCompact(value: number): string {
  if (Math.abs(value) >= 1000) {
    const k = value / 1000;
    const rounded = Math.abs(k) >= 10 ? Math.round(k) : Math.round(k * 10) / 10;
    return `$${rounded}k`;
  }
  return `$${Math.round(value)}`;
}

export function percent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

/** Turns a signed delta into a "+12%" / "−4%" string. */
export function delta(value: number, digits = 0): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
}

/** Relative time from a "minutes ago" integer. */
export function timeAgo(minutes: number): string {
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${Math.round(minutes)}m ago`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)}h ago`;
  const days = hours / 24;
  if (days < 7) return `${Math.round(days)}d ago`;
  const weeks = days / 7;
  if (weeks < 5) return `${Math.round(weeks)}w ago`;
  return `${Math.round(days / 30)}mo ago`;
}

/** Friendly day count: "Today", "Tomorrow", "in 4 days", "2 days ago". */
export function dueLabel(daysFromNow: number | null): string {
  if (daysFromNow === null) return "No date";
  if (daysFromNow === 0) return "Today";
  if (daysFromNow === 1) return "Tomorrow";
  if (daysFromNow === -1) return "Yesterday";
  if (daysFromNow > 1) return `in ${daysFromNow} days`;
  return `${Math.abs(daysFromNow)} days ago`;
}

/** A loose ISO/relative date string straight through, or a friendly relative label. */
export function dateOrRelative(value: string): string {
  if (value.startsWith("in ") || value.endsWith(" ago")) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "MO" from "Maya Okonkwo"; "LH" from "Lumen Health". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Minutes → "45m" / "4h" / "1h 30m" for effort chips. */
export function duration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
