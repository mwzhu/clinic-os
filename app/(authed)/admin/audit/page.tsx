import {
  ShieldCheck,
  Eye,
  Edit3,
  LogIn,
  LogOut,
  FileSignature,
  Pill,
  ClipboardCheck,
  Beaker,
  Package,
  CreditCard,
  Filter,
  Download,
} from "lucide-react";
import { auditEvents, users } from "@/lib/mock-data";
import { fmtDateTime, fmtRelative } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const actionMeta: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  "patient.viewed": { icon: Eye, color: "muted", label: "Patient viewed" },
  "auth.login": { icon: LogIn, color: "muted", label: "Login" },
  "auth.logout": { icon: LogOut, color: "muted", label: "Logout" },
  "medication_order.signed": { icon: FileSignature, color: "emerald", label: "Order signed" },
  "medication_order.sent": { icon: Pill, color: "blue", label: "Order sent" },
  "refill_request.reviewed": { icon: ClipboardCheck, color: "amber", label: "Refill reviewed" },
  "chart_note.created": { icon: Edit3, color: "violet", label: "Chart note created" },
  "consent.signed": { icon: FileSignature, color: "emerald", label: "Consent signed" },
  "lab_result.reviewed": { icon: Beaker, color: "blue", label: "Lab reviewed" },
  "inventory.lot_received": { icon: Package, color: "blue", label: "Lot received" },
  "invoice.payment_received": { icon: CreditCard, color: "emerald", label: "Payment received" },
  "protocol.started": { icon: ClipboardCheck, color: "emerald", label: "Protocol started" },
};

const colorMap: Record<string, string> = {
  muted: "bg-muted text-muted-foreground ring-border",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
};

export default function AuditPage() {
  // Build a denser audit timeline by repeating + jittering
  const expanded = [...auditEvents, ...auditEvents.slice(0, 5)].map((e, i) => ({
    ...e,
    id: `${e.id}-${i}`,
  }));

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Audit log"
        description="Append-only, 6-year retention · Tamper-evident with database-level write protection"
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="h-7 gap-1.5">
              <Filter className="size-3.5" /> Filter by user
            </Button>
            <Button variant="outline" size="sm" className="h-7 gap-1.5">
              <Filter className="size-3.5" /> Filter by action
            </Button>
            <Button variant="outline" size="sm" className="h-7 gap-1.5">
              <Filter className="size-3.5" /> Date range
            </Button>
            <Button variant="outline" size="sm" className="h-7 gap-1.5">
              <Download className="size-3.5" /> Export
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="space-y-2 lg:col-span-1">
          <SectionCard title="Today" padded={false}>
            <div className="px-4 pb-3 text-[13px]">
              <div className="num text-[22px] font-semibold">{auditEvents.length}</div>
              <div className="text-[11.5px] text-muted-foreground">events</div>
            </div>
          </SectionCard>
          <SectionCard title="By action type" padded={false}>
            <ul className="px-4 pb-3 text-[12.5px]">
              {[
                { l: "PHI views", n: 142 },
                { l: "Chart writes", n: 28 },
                { l: "Orders signed", n: 7 },
                { l: "Logins / Logouts", n: 12 },
                { l: "Exports", n: 1 },
              ].map((r) => (
                <li
                  key={r.l}
                  className="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0"
                >
                  <span className="text-muted-foreground">{r.l}</span>
                  <span className="num font-medium">{r.n}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Top actors" padded={false}>
            <ul className="px-4 pb-3 text-[12.5px]">
              {users.slice(0, 4).map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="size-5">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[9px]">
                        {u.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span>{u.name.split(" ").slice(-1)[0]}</span>
                  </div>
                  <span className="num text-muted-foreground">
                    {Math.floor(Math.random() * 20 + 4)}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <SectionCard
          title="Timeline"
          subtitle="Most recent first"
          padded={false}
          className="lg:col-span-3"
        >
          <ul className="divide-y divide-border">
            {expanded.map((e) => {
              const meta = actionMeta[e.action] ?? {
                icon: ShieldCheck,
                color: "muted",
                label: e.action,
              };
              const Icon = meta.icon;
              const actor = users.find((u) => u.id === e.actorUserId);
              return (
                <li
                  key={e.id}
                  className="flex items-start gap-3 px-4 py-2.5 hover:bg-muted/30"
                >
                  <div
                    className={cn(
                      "mt-0.5 grid size-7 place-items-center rounded-md ring-1 ring-inset shrink-0",
                      colorMap[meta.color]
                    )}
                  >
                    <Icon className="size-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-1.5 text-[13px]">
                      <span className="font-medium">{meta.label}</span>
                      <span className="text-muted-foreground">·</span>
                      <span>{actor?.name ?? "—"}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">{e.entityType}</span>
                      <span className="num font-mono text-[11px] text-muted-foreground">
                        {e.entityId}
                      </span>
                    </div>
                    {e.metadata && (
                      <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                        {Object.entries(e.metadata)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 text-right text-[11px] text-muted-foreground">
                    <div className="num">{fmtDateTime(e.createdAt)}</div>
                    <div>{fmtRelative(e.createdAt)} · IP {e.ip}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
