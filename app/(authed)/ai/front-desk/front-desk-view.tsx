"use client";

import { useState } from "react";
import {
  PhoneIncoming,
  PhoneOutgoing,
  Headset,
  ShieldCheck,
  UserPlus,
  Timer,
  PhoneForwarded,
  CalendarCheck,
  Sparkles,
  Play,
  Wrench,
  Bot,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { LiveCallDemo } from "@/components/ai/live-call-demo";
import { Waveform } from "@/components/ai/waveform";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { calls, aiActions, frontDeskStats } from "@/lib/mock-ai";
import { fmtDate, fmtDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Call, CallDisposition } from "@/lib/types";

const dispositionStyle: Record<CallDisposition, { label: string; tone: string }> = {
  completed: { label: "Completed", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  missed: { label: "Missed", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  voicemail: { label: "Voicemail", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  transferred: { label: "Transferred", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  failed: { label: "Failed", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
};

export function FrontDeskView() {
  const [openCall, setOpenCall] = useState<Call | null>(null);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="AI Front Desk"
        description="Answers every call, text, and chat 24/7 — books appointments, captures leads, and escalates clinical questions to staff. Here's what it handled today."
        actions={
          <Button variant="outline" size="sm" className="gap-1.5">
            <Headset className="size-3.5" /> Agent settings
          </Button>
        }
      />

      {/* Stats */}
      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
        <StatTile
          icon={PhoneIncoming}
          tone="blue"
          label="Calls handled"
          value={frontDeskStats.callsHandled}
          hint={`+${frontDeskStats.callsHandledDelta} vs yesterday`}
        />
        <StatTile
          icon={ShieldCheck}
          tone="emerald"
          label="Containment"
          value={`${frontDeskStats.containmentPct}%`}
          hint="No staff needed"
        />
        <StatTile
          icon={CalendarCheck}
          tone="violet"
          label="Bookings made"
          value={frontDeskStats.bookingsMade}
        />
        <StatTile
          icon={UserPlus}
          tone="amber"
          label="Leads created"
          value={frontDeskStats.leadsCreated}
        />
        <StatTile
          icon={Timer}
          tone="cyan"
          label="Avg pickup"
          value={`${frontDeskStats.avgResponseSeconds}s`}
        />
        <StatTile
          icon={PhoneForwarded}
          tone="rose"
          label="Escalations"
          value={frontDeskStats.escalations}
          hint={`${frontDeskStats.afterHoursCaptured} after-hours saved`}
        />
      </div>

      {/* Live demo + agent card */}
      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 flex items-center gap-2">
            <h2 className="text-[14px] font-semibold">Live call</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
              Simulation
            </span>
          </div>
          <LiveCallDemo />
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Bot className="size-4" />
              </span>
              <div>
                <div className="text-[13px] font-semibold">AI Front Desk Agent</div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-600">
                  <span className="size-1.5 rounded-full bg-emerald-500" /> Online · 24/7
                </div>
              </div>
            </div>
          </div>
          <dl className="divide-y divide-border/60 px-4 text-[12.5px]">
            {[
              ["Voice", "Ava — warm, professional"],
              ["Model", "Claude · realtime voice"],
              ["Languages", "English, Spanish"],
              ["Escalation", "Clinical & billing → staff"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-border px-4 py-3">
            <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
              Recent agent actions
            </div>
            <ul className="space-y-2">
              {aiActions
                .filter((a) => a.agentId === "ag_front_desk")
                .map((a) => (
                  <li key={a.id} className="flex gap-2 text-[12px]">
                    <Wrench className="mt-0.5 size-3 shrink-0 text-primary" />
                    <div>
                      <span className="font-medium">{a.tool}</span>
                      <div className="text-muted-foreground">{a.summary}</div>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Recent calls */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-2.5 text-[13px] font-semibold">
          Recent calls
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <th className="h-9 px-3 pl-4 text-left font-medium">Caller</th>
                <th className="h-9 px-3 text-left font-medium">Time</th>
                <th className="h-9 px-3 text-left font-medium">Duration</th>
                <th className="h-9 px-3 text-left font-medium">Handled by</th>
                <th className="h-9 px-3 text-left font-medium">Outcome</th>
                <th className="h-9 px-3 pr-4 text-right font-medium">Disposition</th>
              </tr>
            </thead>
            <tbody>
              {calls.map((c) => {
                const Dir = c.direction === "inbound" ? PhoneIncoming : PhoneOutgoing;
                const d = dispositionStyle[c.disposition];
                return (
                  <tr
                    key={c.id}
                    onClick={() => setOpenCall(c)}
                    className="cursor-pointer border-b border-border last:border-0 transition-colors hover:bg-muted/40"
                  >
                    <td className="px-3 py-2.5 pl-4">
                      <div className="flex items-center gap-2">
                        <Dir
                          className={cn(
                            "size-3.5 shrink-0",
                            c.direction === "inbound" ? "text-blue-600" : "text-violet-600"
                          )}
                        />
                        <div>
                          <div className="font-medium">{c.callerName}</div>
                          <div className="num text-[11px] text-muted-foreground">
                            {c.callerNumber}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {fmtDate(c.startedAt, "MMM d, h:mm a")}
                    </td>
                    <td className="num px-3 py-2.5">{fmtDuration(c.durationSeconds)}</td>
                    <td className="px-3 py-2.5">
                      {c.handledBy === "ai_agent" ? (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-primary">
                          <Sparkles className="size-3" /> AI
                        </span>
                      ) : (
                        <span className="text-[12px] text-muted-foreground">Staff</span>
                      )}
                    </td>
                    <td className="max-w-[280px] px-3 py-2.5">
                      <div className="truncate text-[12.5px]">{c.outcome}</div>
                    </td>
                    <td className="px-3 py-2.5 pr-4 text-right">
                      <span
                        className={cn(
                          "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset",
                          d.tone
                        )}
                      >
                        {d.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Call drawer */}
      <Sheet open={openCall !== null} onOpenChange={(o) => !o && setOpenCall(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {openCall && (
            <>
              <SheetHeader className="border-b border-border">
                <SheetTitle>{openCall.callerName}</SheetTitle>
                <p className="num text-[12px] text-muted-foreground">
                  {openCall.callerNumber} · {openCall.direction} ·{" "}
                  {fmtDate(openCall.startedAt, "MMM d 'at' h:mm a")} ·{" "}
                  {fmtDuration(openCall.durationSeconds)}
                </p>
              </SheetHeader>

              <div className="space-y-4 px-4 pb-6">
                {/* Recording player */}
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <div className="flex items-center gap-3">
                    <Button size="icon-sm" className="rounded-full">
                      <Play className="size-3.5" />
                    </Button>
                    <Waveform active={false} bars={40} className="flex-1" tone="muted" />
                    <span className="num text-[11.5px] text-muted-foreground">
                      {fmtDuration(openCall.durationSeconds)}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Recording &amp; transcript stored in clinic S3 · consent disclosed at call start
                  </p>
                </div>

                {/* AI summary */}
                <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
                    <Sparkles className="size-3.5" /> AI call summary
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/90">
                    {openCall.summary}
                  </p>
                </div>

                {/* Transcript */}
                <div>
                  <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                    Transcript
                  </div>
                  <div className="space-y-2">
                    {openCall.transcript.map((seg, i) => (
                      <div key={i}>
                        {seg.toolCall && (
                          <div className="my-1.5 flex justify-center">
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/5 px-2 py-0.5 text-[10.5px] font-medium text-primary">
                              <Wrench className="size-2.5" /> {seg.toolCall}
                            </span>
                          </div>
                        )}
                        <div
                          className={cn(
                            "flex",
                            seg.speaker === "ai" ? "justify-start" : "justify-end"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[85%] rounded-2xl px-3 py-1.5 text-[12.5px] leading-relaxed",
                              seg.speaker === "ai"
                                ? "rounded-tl-sm bg-muted"
                                : seg.speaker === "staff"
                                  ? "rounded-tr-sm bg-blue-100 text-blue-900"
                                  : "rounded-tr-sm bg-primary text-primary-foreground"
                            )}
                          >
                            <div className="mb-0.5 text-[9.5px] font-medium uppercase tracking-wide opacity-60">
                              {seg.speaker === "ai"
                                ? "AI Front Desk"
                                : seg.speaker === "staff"
                                  ? "Staff"
                                  : openCall.callerName}
                            </div>
                            {seg.text}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
