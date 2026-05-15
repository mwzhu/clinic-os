"use client";

import { useState } from "react";
import { Plus, Users, Send, MessageSquareReply, Megaphone, CalendarClock } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { ChannelBadge, channelMeta } from "@/components/comms/channel-icon";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { campaigns } from "@/lib/mock-marketing";
import { fmtDate, fmtNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

const statusStyle: Record<Campaign["status"], { label: string; tone: string }> = {
  draft: { label: "Draft", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
  scheduled: { label: "Scheduled", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  sending: { label: "Sending", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  sent: { label: "Sent", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
};

export function CampaignsView() {
  const [open, setOpen] = useState<Campaign | null>(null);

  const totalAudience = campaigns.reduce((s, c) => s + c.audience, 0);
  const totalSent = campaigns.reduce((s, c) => s + c.sent, 0);
  const totalReplied = campaigns.reduce((s, c) => s + c.replied, 0);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Campaigns"
        description="Broadcast SMS and email to targeted segments — promos, recalls, membership pushes, and winbacks."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New campaign
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        <StatTile icon={Megaphone} tone="violet" label="Campaigns" value={campaigns.length} />
        <StatTile icon={Users} tone="blue" label="Audience reached" value={fmtNumber(totalAudience)} />
        <StatTile icon={Send} tone="emerald" label="Messages sent" value={fmtNumber(totalSent)} />
        <StatTile
          icon={MessageSquareReply}
          tone="amber"
          label="Replies"
          value={fmtNumber(totalReplied)}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {campaigns.map((c) => {
          const st = statusStyle[c.status];
          const pct = c.audience ? Math.round((c.sent / c.audience) * 100) : 0;
          return (
            <button
              key={c.id}
              onClick={() => setOpen(c)}
              className="group rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-foreground/20 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[14px] font-semibold">{c.name}</h3>
                  <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{c.segment}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                    st.tone
                  )}
                >
                  {st.label}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <ChannelBadge channel={c.channel} />
                {c.scheduledAt && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <CalendarClock className="size-3" />
                    {fmtDate(c.scheduledAt, "MMM d, h:mm a")}
                  </span>
                )}
              </div>

              {/* progress */}
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-muted-foreground">
                  <span>
                    <span className="num font-medium text-foreground">{fmtNumber(c.sent)}</span> /{" "}
                    {fmtNumber(c.audience)} sent
                  </span>
                  <span>
                    <span className="num font-medium text-emerald-700">
                      {fmtNumber(c.replied)}
                    </span>{" "}
                    replies
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail */}
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader className="border-b border-border">
                <SheetTitle>{open.name}</SheetTitle>
                <p className="text-[12px] text-muted-foreground">{open.segment}</p>
              </SheetHeader>
              <div className="space-y-4 px-4 pb-6">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Audience", fmtNumber(open.audience)],
                    ["Delivered", fmtNumber(open.delivered)],
                    ["Replies", fmtNumber(open.replied)],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-border bg-muted/30 py-2">
                      <div className="num text-[16px] font-semibold">{v}</div>
                      <div className="text-[10.5px] uppercase tracking-wide text-muted-foreground">
                        {k}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                    Message preview
                  </div>
                  <div className="rounded-xl bg-muted/40 p-4">
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-[13px] leading-relaxed text-white",
                        "shadow-sm"
                      )}
                      style={{ background: "var(--color-primary)" }}
                    >
                      {open.message}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
                      via {channelMeta[open.channel].label}
                    </div>
                  </div>
                </div>

                <Button className="w-full">
                  {open.status === "draft" ? "Schedule campaign" : "Duplicate campaign"}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
