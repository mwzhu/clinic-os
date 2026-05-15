import { cn } from "@/lib/utils";

type Tone = "neutral" | "emerald" | "blue" | "amber" | "violet" | "rose" | "cyan";

const toneClass: Record<Tone, string> = {
  neutral: "bg-foreground/5 text-foreground ring-foreground/10",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
};

export function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  tone = "neutral",
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-3",
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-md ring-1 ring-inset",
            toneClass[tone]
          )}
        >
          <Icon className="size-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="num text-[19px] font-semibold leading-tight">{value}</div>
        {hint && <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}
