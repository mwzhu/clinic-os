import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  AlertTriangle,
  Activity,
  Users,
  ClipboardList,
  Beaker,
  CreditCard,
  Package,
} from "lucide-react";
import {
  dashboardMetrics,
  trendData,
  programs,
  refillRequests,
  patientProtocols,
  getPatient,
  getProtocolTemplate,
} from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Sparkline, TrendAreaChart, TrendBarChart } from "@/components/charts/sparkline";
import { fmtCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PatientCell } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { BlockerChip } from "@/components/clinical/blocker-chip";

export default function DashboardPage() {
  const churnPatients = patientProtocols
    .filter((p) => p.adherencePct < 95)
    .sort((a, b) => a.adherencePct - b.adherencePct)
    .slice(0, 4);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Owner dashboard"
        description="Clinical and business health at a glance · Vital Health & Wellness Co."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              Export CSV
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              Last 30 days
            </Button>
          </>
        }
      />

      {/* KPI grid */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="MRR"
          value={fmtCurrency(dashboardMetrics.mrr)}
          delta="+8.6%"
          trend="up"
          icon={CreditCard}
          spark={trendData.mrrByMonth}
        />
        <Kpi
          label="Active protocols"
          value={dashboardMetrics.activePatients.toString()}
          delta={`+${dashboardMetrics.activePatients - dashboardMetrics.activePatientsLastMonth}`}
          trend="up"
          icon={Users}
          spark={trendData.activeProtocolsByMonth}
        />
        <Kpi
          label="Refills due this week"
          value={dashboardMetrics.refillsDueThisWeek.toString()}
          delta="+3"
          trend="neutral"
          icon={ClipboardList}
          link="/queue/refills"
        />
        <Kpi
          label="Labs overdue"
          value={dashboardMetrics.labsOverdue.toString()}
          delta=""
          trend="down"
          icon={Beaker}
          link="/cockpit"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-4 lg:col-span-2">
          <SectionCard
            title="Recurring revenue"
            subtitle="Stripe MRR over the last 6 months"
            action={<TrendingUp className="size-4 text-emerald-600" />}
          >
            <TrendAreaChart
              data={trendData.mrrByMonth.map((m) => ({ ...m, value: m.value / 100 }))}
              xKey="month"
              yKey="value"
              yUnit=""
              color="var(--chart-1)"
              height={260}
            />
            <div className="mt-2 flex items-center justify-between text-[12px] text-muted-foreground">
              <span>Current MRR</span>
              <span className="num font-semibold text-foreground">
                {fmtCurrency(dashboardMetrics.mrr)}
              </span>
            </div>
          </SectionCard>

          <SectionCard
            title="Refills processed"
            subtitle="Weekly refill volume, approval-to-fulfillment"
          >
            <TrendBarChart
              data={trendData.refillsProcessedByWeek}
              xKey="week"
              yKey="value"
              color="var(--chart-2)"
              height={220}
            />
          </SectionCard>

          <SectionCard
            title="Protocol distribution"
            subtitle="Active patients by protocol category"
            padded={false}
          >
            <div className="px-4 pb-4">
              {trendData.protocolDistribution.map((d, i) => {
                const max = Math.max(...trendData.protocolDistribution.map((x) => x.value));
                const pct = (d.value / max) * 100;
                return (
                  <div key={d.name} className="mb-2 last:mb-0">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span>{d.name}</span>
                      <span className="num font-medium">{d.value}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          background: `var(--chart-${(i % 5) + 1})`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </div>

        {/* Side column */}
        <div className="space-y-4">
          <SectionCard
            title="Action items"
            subtitle="Cross-functional alerts for the owner"
            padded={false}
          >
            <ul className="divide-y divide-border">
              <ActionRow
                icon={ClipboardList}
                label={`${dashboardMetrics.refillsDueThisWeek} refills need review`}
                hint="Some have multiple gates failing"
                tone="amber"
                href="/queue/refills"
              />
              <ActionRow
                icon={Beaker}
                label={`${dashboardMetrics.labsOverdue} patients have overdue labs`}
                hint="Blocking refills"
                tone="rose"
                href="/cockpit"
              />
              <ActionRow
                icon={Package}
                label={`${dashboardMetrics.expiringInventory} vials expiring in 60d`}
                hint="≈ $4,180 inventory at risk"
                tone="rose"
                href="/inventory"
              />
              <ActionRow
                icon={Package}
                label={`${dashboardMetrics.lowStockProducts} products below reorder`}
                hint="Tirzepatide low stock"
                tone="amber"
                href="/inventory"
              />
              <ActionRow
                icon={AlertTriangle}
                label={`${dashboardMetrics.churnRiskCount} patients at churn risk`}
                hint="No portal activity 30+ days"
                tone="amber"
                href="/patients"
              />
            </ul>
          </SectionCard>

          <SectionCard
            title="Programs"
            subtitle="MRR by program / subscription count"
            padded={false}
          >
            <ul className="divide-y divide-border">
              {programs.map((p) => (
                <li key={p.id} className="px-4 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium">{p.name}</span>
                    <span className="num text-[13px] font-medium">{fmtCurrency(p.mrr)}</span>
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {p.activeSubscriptions} active · {fmtCurrency(p.basePriceCents)}/mo
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard
            title="Patients at risk"
            subtitle="Adherence below 95%"
            padded={false}
          >
            <ul className="divide-y divide-border">
              {churnPatients.map((pp) => {
                const patient = getPatient(pp.patientId)!;
                const t = getProtocolTemplate(pp.templateId)!;
                return (
                  <li key={pp.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <PatientCell patient={patient} size="sm" />
                      <ProtocolPill name={t.shortName} category={t.category} compact />
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "num text-[12px] font-semibold",
                          pp.adherencePct < 90 ? "text-rose-700" : "text-amber-700"
                        )}
                      >
                        {pp.adherencePct}%
                      </span>
                      <BlockerChip blocker={pp.blockedBy ?? "none"} compact />
                    </div>
                  </li>
                );
              })}
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  delta,
  trend,
  icon: Icon,
  spark,
  link,
}: {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
  spark?: { value: number; [k: string]: unknown }[];
  link?: string;
}) {
  return (
    <a
      href={link ?? "#"}
      className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 lift"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-3.5" />
          </div>
          <div className="text-[11.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
        </div>
        <ArrowRight className="size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="num text-[24px] font-semibold tracking-tight">{value}</div>
          {delta && (
            <div
              className={cn(
                "num text-[11.5px] font-medium",
                trend === "up"
                  ? "text-emerald-700"
                  : trend === "down"
                    ? "text-rose-700"
                    : "text-muted-foreground"
              )}
            >
              {trend === "up" && <TrendingUp className="-mt-0.5 mr-0.5 inline size-3" />}
              {trend === "down" && <TrendingDown className="-mt-0.5 mr-0.5 inline size-3" />}
              {delta} <span className="text-muted-foreground">vs prev month</span>
            </div>
          )}
        </div>
        {spark && (
          <div className="h-12 w-28">
            <Sparkline data={spark} height={48} />
          </div>
        )}
      </div>
    </a>
  );
}

function ActionRow({
  icon: Icon,
  label,
  hint,
  tone,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  hint: string;
  tone: "amber" | "rose";
  href: string;
}) {
  return (
    <li>
      <a
        href={href}
        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30"
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid size-8 place-items-center rounded-md ring-1 ring-inset",
              tone === "amber" && "bg-amber-50 text-amber-800 ring-amber-200",
              tone === "rose" && "bg-rose-50 text-rose-700 ring-rose-200"
            )}
          >
            <Icon className="size-4" />
          </div>
          <div>
            <div className="text-[13px] font-medium">{label}</div>
            <div className="text-[11.5px] text-muted-foreground">{hint}</div>
          </div>
        </div>
        <ArrowRight className="size-3.5 text-muted-foreground" />
      </a>
    </li>
  );
}
