import { Plus, TriangleAlert, Check } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { ChannelIcon } from "@/components/comms/channel-icon";
import { channelAccounts } from "@/lib/mock-comms";
import { fmtNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusMeta = {
  connected: { label: "Connected", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  action_needed: {
    label: "Action needed",
    tone: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  not_connected: { label: "Not connected", tone: "bg-zinc-100 text-zinc-600 ring-zinc-200" },
} as const;

export default function ChannelsSettings() {
  return (
    <div className="max-w-4xl px-6 py-6 lg:px-8">
      <PageHeader
        title="Channels"
        description="Every way patients and leads reach the clinic — all of these flow into one unified Inbox and feed the AI Front Desk."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> Connect channel
          </Button>
        }
      />

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {channelAccounts.map((c) => {
            const st = statusMeta[c.status];
            return (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3.5">
                <ChannelIcon channel={c.kind} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-medium">{c.label}</span>
                    <span
                      className={cn(
                        "inline-flex h-4.5 items-center gap-1 rounded px-1.5 text-[10px] font-medium ring-1 ring-inset",
                        st.tone
                      )}
                    >
                      {c.status === "connected" ? (
                        <Check className="size-2.5" />
                      ) : c.status === "action_needed" ? (
                        <TriangleAlert className="size-2.5" />
                      ) : null}
                      {st.label}
                    </span>
                  </div>
                  <div className="num text-[11.5px] text-muted-foreground">{c.identifier}</div>
                </div>
                <div className="hidden text-right sm:block">
                  <div className="num text-[13px] font-semibold">{fmtNumber(c.volume30d)}</div>
                  <div className="text-[10.5px] text-muted-foreground">msgs · 30d</div>
                </div>
                <Button
                  size="sm"
                  variant={c.status === "action_needed" ? "default" : "outline"}
                >
                  {c.status === "action_needed" ? "Fix" : "Manage"}
                </Button>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      <p className="mt-3 text-[12px] text-muted-foreground">
        Two-way conversations on BAA-covered channels may contain PHI — consent, retention, and
        audit logging are enforced per channel.
      </p>
    </div>
  );
}
