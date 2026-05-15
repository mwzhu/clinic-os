"use client";

import { useState } from "react";
import { Plus, Zap, Workflow } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { AutomationFlow } from "@/components/marketing/automation-flow";
import { ChannelBadge } from "@/components/comms/channel-icon";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { automations } from "@/lib/mock-marketing";
import { fmtNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Automation } from "@/lib/types";

export function AutomationsView() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(automations.map((a) => [a.id, a.enabled]))
  );
  const [open, setOpen] = useState<Automation | null>(null);

  const activeCount = Object.values(enabled).filter(Boolean).length;

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Automations"
        description={
          <>
            <span className="num font-medium text-foreground">{activeCount}</span> of{" "}
            {automations.length} automations active — multi-step sequences that run on triggers,
            so follow-up never slips.
          </>
        }
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New automation
          </Button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-2">
        {automations.map((a) => {
          const on = enabled[a.id];
          return (
            <div
              key={a.id}
              className={cn(
                "rounded-xl border bg-card p-4 transition-colors",
                on ? "border-border" : "border-border bg-muted/20"
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset",
                    on
                      ? "bg-primary/10 text-primary ring-primary/20"
                      : "bg-muted text-muted-foreground ring-border"
                  )}
                >
                  <Workflow className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-[13.5px] font-semibold">{a.name}</h3>
                    {a.isSystem && (
                      <span className="rounded bg-muted px-1.5 py-px text-[9.5px] font-medium uppercase tracking-wide text-muted-foreground">
                        Built-in
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                    {a.description}
                  </p>
                </div>
                <Switch
                  checked={on}
                  onCheckedChange={(v) => setEnabled((e) => ({ ...e, [a.id]: v }))}
                />
              </div>

              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  <Zap className="size-3" /> {a.trigger}
                </span>
                <ChannelBadge channel={a.channel} />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                <div className="flex gap-4 text-[11.5px]">
                  <span>
                    <span className="num font-semibold text-foreground">
                      {fmtNumber(a.stats.enrolled)}
                    </span>{" "}
                    <span className="text-muted-foreground">enrolled</span>
                  </span>
                  <span>
                    <span className="num font-semibold text-emerald-700">
                      {a.stats.conversionPct}%
                    </span>{" "}
                    <span className="text-muted-foreground">conversion</span>
                  </span>
                </div>
                <Button size="xs" variant="ghost" onClick={() => setOpen(a)}>
                  View flow
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Flow detail */}
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader className="border-b border-border">
                <SheetTitle>{open.name}</SheetTitle>
                <p className="text-[12px] text-muted-foreground">{open.description}</p>
              </SheetHeader>
              <div className="space-y-4 px-4 pb-6">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    <Zap className="size-3" /> {open.trigger}
                  </span>
                  <ChannelBadge channel={open.channel} />
                </div>
                <AutomationFlow steps={open.steps} />
                <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
                  {[
                    ["Enrolled", fmtNumber(open.stats.enrolled)],
                    ["Completed", fmtNumber(open.stats.completed)],
                    ["Conversion", `${open.stats.conversionPct}%`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div className="num text-[16px] font-semibold">{v}</div>
                      <div className="text-[10.5px] uppercase tracking-wide text-muted-foreground">
                        {k}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
