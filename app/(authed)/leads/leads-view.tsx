"use client";

import { useState } from "react";
import {
  Plus,
  GripVertical,
  Sparkles,
  ArrowRight,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { ColorAvatar } from "@/components/shell/color-avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { leads as seedLeads } from "@/lib/mock-marketing";
import { users } from "@/lib/mock-data";
import { fmtCurrency, fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Lead, LeadSource, LeadStage } from "@/lib/types";

const stages: { id: LeadStage; label: string; dot: string }[] = [
  { id: "new", label: "New", dot: "bg-blue-500" },
  { id: "contacted", label: "Contacted", dot: "bg-violet-500" },
  { id: "consult_booked", label: "Consult Booked", dot: "bg-amber-500" },
  { id: "consult_completed", label: "Consult Done", dot: "bg-cyan-500" },
  { id: "won", label: "Won", dot: "bg-emerald-500" },
  { id: "lost", label: "Lost", dot: "bg-zinc-400" },
];

const sourceLabel: Record<LeadSource, string> = {
  web_form: "Web form",
  google: "Google",
  instagram: "Instagram",
  facebook: "Facebook",
  referral: "Referral",
  call: "Call",
  walk_in: "Walk-in",
};

export function LeadsView() {
  const [list, setList] = useState<Lead[]>(seedLeads);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<LeadStage | null>(null);
  const [openLead, setOpenLead] = useState<Lead | null>(null);

  function move(id: string, stage: LeadStage) {
    setList((ls) => ls.map((l) => (l.id === id ? { ...l, stage } : l)));
  }

  const pipelineValue = list
    .filter((l) => l.stage !== "lost" && l.stage !== "won")
    .reduce((s, l) => s + l.estValueCents, 0);

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-6 lg:px-8">
        <PageHeader
          title="Leads"
          description={
            <>
              <span className="num font-medium text-foreground">
                {fmtCurrency(pipelineValue)}
              </span>{" "}
              in open pipeline across {list.length} leads. Drag a card to move it through the
              funnel.
            </>
          }
          actions={
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> New lead
            </Button>
          }
        />
      </div>

      {/* Board */}
      <div className="min-h-0 flex-1 overflow-x-auto px-6 pb-6 lg:px-8">
        <div className="flex h-full gap-3">
          {stages.map((stage) => {
            const items = list.filter((l) => l.stage === stage.id);
            const value = items.reduce((s, l) => s + l.estValueCents, 0);
            return (
              <div
                key={stage.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage.id);
                }}
                onDragLeave={() => setOverStage((s) => (s === stage.id ? null : s))}
                onDrop={() => {
                  if (dragId) move(dragId, stage.id);
                  setDragId(null);
                  setOverStage(null);
                }}
                className={cn(
                  "flex w-[270px] shrink-0 flex-col rounded-xl border bg-card/50 transition-colors",
                  overStage === stage.id
                    ? "border-primary/40 bg-primary/5"
                    : "border-border"
                )}
              >
                <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
                  <span className={cn("size-2 rounded-full", stage.dot)} />
                  <span className="text-[12.5px] font-semibold">{stage.label}</span>
                  <span className="num rounded-full bg-muted px-1.5 text-[10.5px] font-medium text-muted-foreground">
                    {items.length}
                  </span>
                  {value > 0 && (
                    <span className="num ml-auto text-[10.5px] text-muted-foreground">
                      {fmtCurrency(value)}
                    </span>
                  )}
                </div>
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
                  {items.map((lead) => {
                    const owner = users.find((u) => u.id === lead.ownerUserId);
                    return (
                      <article
                        key={lead.id}
                        draggable
                        onDragStart={() => setDragId(lead.id)}
                        onDragEnd={() => setDragId(null)}
                        onClick={() => setOpenLead(lead)}
                        className={cn(
                          "group cursor-pointer rounded-lg border border-border bg-card p-2.5 transition-all hover:border-foreground/20 hover:shadow-sm",
                          dragId === lead.id && "opacity-40"
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <ColorAvatar
                            name={`${lead.firstName} ${lead.lastName}`}
                            color={lead.avatarColor}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[12.5px] font-semibold">
                              {lead.firstName} {lead.lastName}
                            </div>
                            <div className="truncate text-[11px] text-muted-foreground">
                              {lead.treatmentInterest}
                            </div>
                          </div>
                          <GripVertical className="size-3.5 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground" />
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                            {sourceLabel[lead.source]}
                          </span>
                          {lead.estValueCents > 0 && (
                            <span className="num text-[10.5px] font-medium text-emerald-700">
                              {fmtCurrency(lead.estValueCents)}
                            </span>
                          )}
                          {owner && (
                            <span className="ml-auto" title={owner.name}>
                              <ColorAvatar
                                name={owner.name}
                                color={owner.avatarColor}
                                size="xs"
                              />
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                  {items.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border/70 py-6 text-center text-[11px] text-muted-foreground">
                      Drop leads here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lead detail */}
      <Sheet open={openLead !== null} onOpenChange={(o) => !o && setOpenLead(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {openLead && (
            <>
              <SheetHeader className="border-b border-border">
                <div className="flex items-center gap-3">
                  <ColorAvatar
                    name={`${openLead.firstName} ${openLead.lastName}`}
                    color={openLead.avatarColor}
                    size="lg"
                  />
                  <div>
                    <SheetTitle>
                      {openLead.firstName} {openLead.lastName}
                    </SheetTitle>
                    <p className="text-[12px] text-muted-foreground">
                      {openLead.treatmentInterest}
                    </p>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-4 px-4 pb-6">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ["Source", sourceLabel[openLead.source]],
                    ["Stage", stages.find((s) => s.id === openLead.stage)?.label ?? ""],
                    ["Est. value", fmtCurrency(openLead.estValueCents)],
                    [
                      "Owner",
                      users.find((u) => u.id === openLead.ownerUserId)?.name ?? "—",
                    ],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-border bg-muted/30 px-2.5 py-2">
                      <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                        {k}
                      </div>
                      <div className="text-[12.5px] font-medium">{v}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 text-[12.5px]">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span>{openLead.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span className="num">{openLead.phone}</span>
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                    Activity
                  </div>
                  <ol className="space-y-2.5 border-l border-border pl-3">
                    {openLead.notes.map((n, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -left-[15px] top-1 size-2 rounded-full bg-primary ring-2 ring-card" />
                        <div className="text-[12.5px] leading-snug">{n.body}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
                          <Clock className="size-2.5" />
                          {fmtDate(n.at, "MMM d, h:mm a")} · {n.by}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {openLead.stage !== "won" && openLead.stage !== "lost" && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
                      <Sparkles className="size-3.5" /> Next best action
                    </div>
                    <p className="mt-1 text-[12px] text-foreground/90">
                      Lead Nurture suggests a follow-up text with a consult booking link.
                    </p>
                  </div>
                )}

                <Button className="w-full gap-1.5">
                  Convert to patient <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
