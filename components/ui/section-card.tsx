import { cn } from "@/lib/utils";

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className,
  padded = true,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("rounded-lg border border-border bg-card", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2">
          <div className="min-w-0">
            {title && (
              <h3 className="text-[13.5px] font-semibold leading-snug text-foreground">{title}</h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[12px] text-muted-foreground leading-snug">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={cn(padded && "px-4 pb-4")}>{children}</div>
    </section>
  );
}

export function StatRow({
  label,
  value,
  hint,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2 last:border-0">
      <span className="text-[12.5px] text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right">
        <span className="text-[13px] font-medium text-foreground">{value}</span>
        {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
      </span>
    </div>
  );
}
