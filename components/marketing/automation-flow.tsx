import { Zap, Clock, Send, Split, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AutomationStep } from "@/lib/types";

const stepMeta: Record<
  AutomationStep["kind"],
  { icon: React.ComponentType<{ className?: string }>; tone: string; tag: string }
> = {
  trigger: { icon: Zap, tone: "bg-primary/10 text-primary ring-primary/20", tag: "Trigger" },
  wait: { icon: Clock, tone: "bg-zinc-100 text-zinc-600 ring-zinc-200", tag: "Wait" },
  send: { icon: Send, tone: "bg-blue-50 text-blue-700 ring-blue-200", tag: "Send" },
  branch: { icon: Split, tone: "bg-amber-50 text-amber-800 ring-amber-200", tag: "Branch" },
  create_task: {
    icon: ListChecks,
    tone: "bg-violet-50 text-violet-700 ring-violet-200",
    tag: "Task",
  },
};

/** Vertical node diagram for an automation's steps. */
export function AutomationFlow({ steps }: { steps: AutomationStep[] }) {
  return (
    <div className="relative">
      {steps.map((step, i) => {
        const meta = stepMeta[step.kind];
        const Icon = meta.icon;
        const last = i === steps.length - 1;
        return (
          <div key={i} className="relative flex gap-3 pb-3 last:pb-0">
            {/* connector */}
            {!last && (
              <span className="absolute left-[15px] top-8 bottom-0 w-px bg-border" />
            )}
            <span
              className={cn(
                "z-10 grid size-8 shrink-0 place-items-center rounded-full ring-1 ring-inset",
                meta.tone
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-semibold">{step.label}</span>
                <span className="rounded bg-muted px-1.5 py-px text-[9.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  {meta.tag}
                </span>
              </div>
              {step.detail && (
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">{step.detail}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
