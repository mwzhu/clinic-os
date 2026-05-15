import { format, formatDistanceToNow, parseISO } from "date-fns";

export const TODAY = new Date("2026-05-12T10:00:00Z");

export function fmtDate(iso: string, fmt = "MMM d, yyyy") {
  try {
    return format(parseISO(iso), fmt);
  } catch {
    return iso;
  }
}

export function fmtDateTime(iso: string) {
  return fmtDate(iso, "MMM d, yyyy 'at' h:mm a");
}

export function fmtRelative(iso: string) {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true });
  } catch {
    return iso;
  }
}

export function fmtCurrency(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function fmtNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function daysUntil(iso: string) {
  const target = parseISO(iso);
  const diff = Math.round((target.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function daysSince(iso: string) {
  return -daysUntil(iso);
}

export function relativeDay(iso: string) {
  const d = daysUntil(iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d > 0) return `In ${d} days`;
  return `${-d} days ago`;
}

/** Seconds → "m:ss" (e.g. 142 → "2:22"). */
export function fmtDuration(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
