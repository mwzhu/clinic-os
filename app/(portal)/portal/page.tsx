import Link from "next/link";
import {
  Pill,
  Activity,
  Beaker,
  CreditCard,
  ChevronRight,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import {
  bodyCompHistory,
  getPatientProtocols,
  getProtocolTemplate,
  patients,
  invoices,
  users,
} from "@/lib/mock-data";
import { fmtCurrency, fmtDate, relativeDay } from "@/lib/format";
import { TrendLineChart } from "@/components/charts/sparkline";
import { Button } from "@/components/ui/button";

export default function PortalHome() {
  const me = patients[0];
  const protocol = getPatientProtocols(me.id)[0];
  const template = protocol ? getProtocolTemplate(protocol.templateId) : null;
  const provider = users.find((u) => u.id === me.primaryProviderId);
  const openInvoice = invoices.find((i) => i.patientId === me.id && i.status !== "paid");
  const bodyData = bodyCompHistory.filter((b) => b.patientId === me.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      {/* Hero greeting */}
      <div>
        <div className="text-[12px] uppercase tracking-wider text-muted-foreground">
          {fmtDate(new Date().toISOString(), "EEEE")}
        </div>
        <h1 className="mt-0.5 text-[24px] font-semibold tracking-tight lg:text-[28px]">
          Hi, {me.preferredName ?? me.firstName}.
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Your next injection is{" "}
          <span className="font-medium text-foreground">
            {protocol && relativeDay(protocol.nextDoseAt).toLowerCase()}
          </span>
          . You&apos;ve done amazing work — down{" "}
          <span className="font-medium text-emerald-700">
            {(bodyData[0].weightKg - bodyData[bodyData.length - 1].weightKg).toFixed(1)} kg
          </span>{" "}
          this year.
        </p>
      </div>

      {/* Quick actions */}
      {protocol && template && (
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/8 via-primary/4 to-transparent p-5">
          <div className="flex items-center gap-2 text-[11.5px] uppercase tracking-wider text-primary">
            <Sparkles className="size-3.5" />
            Your protocol
          </div>
          <div className="mt-1.5 text-[18px] font-semibold">{template.name}</div>
          <div className="mt-0.5 text-[13px] text-muted-foreground">
            Currently <span className="num font-medium text-foreground">{protocol.currentDose}</span> · Week{" "}
            <span className="num font-medium text-foreground">{protocol.cycleWeek}</span> of{" "}
            <span className="num">{protocol.totalWeeks}</span>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(protocol.cycleWeek / protocol.totalWeeks) * 100}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-background/70 px-2 py-2">
              <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                Next dose
              </div>
              <div className="num mt-0.5 text-[14px] font-semibold">
                {fmtDate(protocol.nextDoseAt, "MMM d")}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 px-2 py-2">
              <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                Refill
              </div>
              <div className="num mt-0.5 text-[14px] font-semibold">
                {fmtDate(protocol.nextRefillAt, "MMM d")}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 px-2 py-2">
              <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                Adherence
              </div>
              <div className="num mt-0.5 text-[14px] font-semibold text-emerald-700">
                {protocol.adherencePct}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action cards */}
      <div className="grid grid-cols-2 gap-3">
        <ActionCard
          href="/portal/refill"
          icon={Pill}
          label="Request refill"
          color="emerald"
          hint="Next due in 6 days"
        />
        <ActionCard
          href="/portal/check-in"
          icon={Activity}
          label="Weekly check-in"
          color="violet"
          hint="2 min · due today"
          badge="!"
        />
        <ActionCard
          href="/portal/labs"
          icon={Beaker}
          label="My labs"
          color="blue"
          hint="Last drawn Feb 15"
        />
        <ActionCard
          href="/portal/messages"
          icon={MessageSquare}
          label="Message my care team"
          color="amber"
          hint="Replies typically < 1 day"
        />
      </div>

      {/* Open items */}
      {openInvoice && (
        <Link
          href="/portal/billing"
          className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 hover:bg-amber-100/60"
        >
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-md bg-amber-100 text-amber-700">
              <CreditCard className="size-4" />
            </div>
            <div>
              <div className="text-[13px] font-medium text-amber-900">
                Invoice for {fmtCurrency(openInvoice.amount)} due {fmtDate(openInvoice.dueAt, "MMM d")}
              </div>
              <div className="text-[11.5px] text-amber-800/80">{openInvoice.programName}</div>
            </div>
          </div>
          <ChevronRight className="size-4 text-amber-900" />
        </Link>
      )}

      {/* Progress chart */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-[14px] font-semibold">Your progress</div>
            <div className="text-[12px] text-muted-foreground">
              Down{" "}
              <span className="num font-medium text-emerald-700">
                {(bodyData[0].weightKg - bodyData[bodyData.length - 1].weightKg).toFixed(1)} kg
              </span>{" "}
              over the last {bodyData.length} months
            </div>
          </div>
          <Button variant="outline" size="sm" className="h-7 text-[12px]">
            Log weight
          </Button>
        </div>
        <TrendLineChart
          data={bodyData.map((b) => ({
            month: fmtDate(b.measuredAt, "MMM"),
            weight: Number(b.weightKg.toFixed(1)),
          }))}
          xKey="month"
          yKey="weight"
          yUnit=" kg"
          color="var(--chart-1)"
          height={180}
        />
      </div>

      {/* Care team */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-2 text-[14px] font-semibold">Your care team</div>
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-full bg-emerald-100 text-emerald-700 text-[14px] font-medium">
            {provider?.initials}
          </div>
          <div>
            <div className="text-[14px] font-medium">{provider?.name}</div>
            <div className="text-[12px] text-muted-foreground">{provider?.title}</div>
          </div>
          <Link
            href="/portal/messages"
            className="ml-auto inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] hover:bg-muted"
          >
            <MessageSquare className="size-3.5" /> Message
          </Link>
        </div>
      </div>
    </div>
  );
}

function ActionCard({
  href,
  icon: Icon,
  label,
  color,
  hint,
  badge,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  color: "emerald" | "violet" | "blue" | "amber";
  hint?: string;
  badge?: string;
}) {
  const cm = {
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
  }[color];
  return (
    <Link
      href={href}
      className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-sm active:scale-[0.99]"
    >
      <div className={`grid size-10 place-items-center rounded-xl ring-1 ring-inset ${cm}`}>
        <Icon className="size-5" />
      </div>
      <div>
        <div className="text-[13.5px] font-semibold">{label}</div>
        {hint && <div className="text-[11.5px] text-muted-foreground">{hint}</div>}
      </div>
      {badge && (
        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-rose-500 text-[11px] font-semibold text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}
