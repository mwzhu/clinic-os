import {
  AlertCircle,
  CheckCircle2,
  Beaker,
  CreditCard,
  CalendarCheck,
  Activity,
  Package,
  FileWarning,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Blocker } from "@/lib/types";

const config: Record<
  Blocker,
  { label: string; icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  none: {
    label: "Ready",
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900",
  },
  labs_overdue: {
    label: "Labs overdue",
    icon: Beaker,
    tone: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:ring-rose-900",
  },
  payment_due: {
    label: "Payment due",
    icon: CreditCard,
    tone: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900",
  },
  follow_up_due: {
    label: "Follow-up due",
    icon: CalendarCheck,
    tone: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900",
  },
  side_effect_flag: {
    label: "Side-effect flag",
    icon: Activity,
    tone: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:ring-rose-900",
  },
  inventory_low: {
    label: "Inventory low",
    icon: Package,
    tone: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900",
  },
  consent_expired: {
    label: "Consent expired",
    icon: FileWarning,
    tone: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:ring-rose-900",
  },
};

export function BlockerChip({ blocker, compact }: { blocker: Blocker; compact?: boolean }) {
  const cfg = config[blocker] ?? config.none;
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md ring-1 ring-inset text-[11.5px] font-medium",
        cfg.tone,
        compact ? "h-5 px-1.5" : "h-6 px-2"
      )}
    >
      <Icon className={cn("shrink-0", compact ? "size-3" : "size-3.5")} />
      <span>{cfg.label}</span>
    </span>
  );
}

export function BlockerDot({ blocker }: { blocker: Blocker }) {
  const tone =
    blocker === "none"
      ? "bg-emerald-500"
      : blocker === "labs_overdue" || blocker === "side_effect_flag" || blocker === "consent_expired"
        ? "bg-rose-500"
        : blocker === "payment_due" || blocker === "follow_up_due"
          ? "bg-amber-500"
          : "bg-blue-500";
  return <span className={cn("inline-block size-1.5 rounded-full", tone)} />;
}
