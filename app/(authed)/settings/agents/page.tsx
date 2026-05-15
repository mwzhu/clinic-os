"use client";

import { useState } from "react";
import {
  Headset,
  NotebookPen,
  MessageSquare,
  UserPlus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Switch } from "@/components/ui/switch";
import { aiAgents } from "@/lib/mock-ai";
import { cn } from "@/lib/utils";
import type { AiAgentKind } from "@/lib/types";

const kindIcon: Record<AiAgentKind, React.ComponentType<{ className?: string }>> = {
  front_desk: Headset,
  scribe: NotebookPen,
  inbox_copilot: MessageSquare,
  lead_nurture: UserPlus,
};

export default function AgentsSettings() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(aiAgents.map((a) => [a.id, a.enabled]))
  );

  return (
    <div className="max-w-4xl px-6 py-6 lg:px-8">
      <PageHeader
        title="AI Agents"
        description="Configure the AI workforce — playbooks, voice, and the tools each agent may use. Agents draft and prepare; people approve anything that matters."
      />

      {/* Doctrine note */}
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2.5">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-[12.5px] leading-relaxed text-foreground/90">
          Tools marked <span className="font-medium text-amber-700">Needs approval</span> route to
          the Approvals queue instead of running. Refill, dosing, order-signing, and payment tools
          are never granted to any agent.
        </p>
      </div>

      <div className="space-y-3">
        {aiAgents.map((agent) => {
          const Icon = kindIcon[agent.kind];
          const on = enabled[agent.id];
          return (
            <div
              key={agent.id}
              className={cn(
                "overflow-hidden rounded-xl border bg-card",
                on ? "border-border" : "border-border bg-muted/20"
              )}
            >
              <div className="flex items-start gap-3 border-b border-border px-4 py-3.5">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset",
                    on
                      ? "bg-primary/10 text-primary ring-primary/20"
                      : "bg-muted text-muted-foreground ring-border"
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold">{agent.name}</h3>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                        on
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {on ? "Active" : "Paused"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {agent.description}
                  </p>
                </div>
                <Switch
                  checked={on}
                  onCheckedChange={(v) => setEnabled((e) => ({ ...e, [agent.id]: v }))}
                />
              </div>

              <div className="grid gap-0 sm:grid-cols-2">
                {/* Config */}
                <dl className="divide-y divide-border/60 border-b border-border px-4 sm:border-b-0 sm:border-r">
                  {[
                    ["Model", agent.model],
                    ...(agent.voice ? [["Voice", agent.voice]] : []),
                    ["Hours", agent.hours],
                    ["FAQ entries", agent.faqCount ? `${agent.faqCount} in playbook` : "—"],
                    ["Escalation", agent.escalationRule],
                  ].map(([k, v]) => (
                    <div key={k} className="py-2.5">
                      <dt className="text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                        {k}
                      </dt>
                      <dd className="mt-0.5 text-[12.5px]">{v}</dd>
                    </div>
                  ))}
                </dl>

                {/* Tools */}
                <div className="px-4 py-3">
                  <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                    Tool allowlist
                  </div>
                  <ul className="space-y-1.5">
                    {agent.tools.map((t) => (
                      <li key={t.name} className="flex items-center gap-2">
                        <code className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-foreground/80">
                          {t.name}
                        </code>
                        <span
                          className={cn(
                            "ml-auto rounded px-1.5 py-px text-[10px] font-medium ring-1 ring-inset",
                            t.classification === "autonomous"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-amber-50 text-amber-800 ring-amber-200"
                          )}
                        >
                          {t.classification === "autonomous" ? "Autonomous" : "Needs approval"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-border bg-muted/30 px-4 py-2.5">
                {agent.stats.map((s) => (
                  <div key={s.label} className="flex items-center gap-1.5 text-[11.5px]">
                    <Sparkles className="size-3 text-primary" />
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="num font-semibold">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
