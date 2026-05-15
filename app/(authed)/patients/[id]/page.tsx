import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Beaker,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Mail,
  MessageSquare,
  Package,
  Pill,
  StickyNote,
} from "lucide-react";
import {
  bodyCompHistory,
  getPatient,
  getPatientAppointments,
  getPatientCheckIns,
  getPatientInvoices,
  getPatientLabs,
  getPatientMessages,
  getPatientOrders,
  getPatientProtocols,
  getProtocolTemplate,
  pharmacies,
  users,
  refillRequests,
} from "@/lib/mock-data";
import { fmtCurrency, fmtDate, fmtRelative, relativeDay } from "@/lib/format";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { TrendLineChart } from "@/components/charts/sparkline";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { BlockerChip } from "@/components/clinical/blocker-chip";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/clinical/status-badge";
import { cn } from "@/lib/utils";

export default async function PatientOverview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();

  const protocols = getPatientProtocols(patient.id);
  const activeProtocol = protocols.find((p) => p.status === "active") ?? protocols[0];
  const template = activeProtocol ? getProtocolTemplate(activeProtocol.templateId) : null;
  const pharmacy = activeProtocol
    ? pharmacies.find((p) => p.id === activeProtocol.pharmacyId)
    : null;
  const labs = getPatientLabs(patient.id);
  const orders = getPatientOrders(patient.id);
  const invoices = getPatientInvoices(patient.id);
  const checkIns = getPatientCheckIns(patient.id);
  const messages = getPatientMessages(patient.id);
  const appointments = getPatientAppointments(patient.id);
  const provider = users.find((u) => u.id === patient.primaryProviderId);
  const bodyData = bodyCompHistory.filter((b) => b.patientId === patient.id);
  const refills = refillRequests.filter((r) => r.patientId === patient.id);

  return (
    <div className="grid grid-cols-1 gap-5 px-6 py-5 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-6">
      {/* Left sidebar */}
      <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-20 lg:self-start">
        <SectionCard title="Demographics" padded={false}>
          <div className="px-4 pb-3">
            <StatRow label="Date of birth" value={fmtDate(patient.dob, "MMM d, yyyy")} />
            <StatRow label="Age / Sex" value={`${patient.age}y · ${patient.sex}`} />
            <StatRow label="Pronouns" value={patient.pronouns} />
            <StatRow label="Address" value={`${patient.city}, ${patient.state}`} />
            <StatRow label="Source" value={patient.source} />
            <StatRow label="Patient since" value={fmtDate(patient.startedAt, "MMM yyyy")} />
            <StatRow
              label="Primary provider"
              value={provider?.name.replace("Dr. ", "Dr. ")}
              hint={provider?.title}
            />
          </div>
        </SectionCard>

        <SectionCard title="Medical history" padded={false}>
          <div className="px-4 pb-3 space-y-3 text-[12.5px]">
            <div>
              <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                Conditions
              </div>
              <div className="flex flex-wrap gap-1">
                {patient.conditions.length === 0 ? (
                  <span className="text-muted-foreground">None reported</span>
                ) : (
                  patient.conditions.map((c) => (
                    <span
                      key={c}
                      className="inline-flex h-5 items-center rounded bg-muted px-1.5 text-[11.5px] font-medium text-foreground/80"
                    >
                      {c}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                Allergies
              </div>
              <div className="flex flex-wrap gap-1">
                {patient.allergies.length === 0 ? (
                  <span className="text-muted-foreground">NKDA</span>
                ) : (
                  patient.allergies.map((c) => (
                    <span
                      key={c}
                      className="inline-flex h-5 items-center rounded bg-rose-50 px-1.5 text-[11.5px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200"
                    >
                      {c}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                Current medications
              </div>
              <div className="space-y-0.5">
                {patient.currentMedications.length === 0 ? (
                  <span className="text-muted-foreground">None</span>
                ) : (
                  patient.currentMedications.map((m) => (
                    <div key={m} className="text-[12.5px]">
                      {m}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Active protocols"
          action={
            <Link
              href={`/patients/${patient.id}/protocols`}
              className="text-[12px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
            >
              All <ArrowUpRight className="size-3" />
            </Link>
          }
          padded={false}
        >
          <div className="space-y-2 px-4 pb-3">
            {protocols
              .filter((p) => p.status === "active")
              .map((pp) => {
                const t = getProtocolTemplate(pp.templateId)!;
                return (
                  <div
                    key={pp.id}
                    className="rounded-md border border-border bg-background p-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <ProtocolPill name={t.shortName} category={t.category} compact />
                      <BlockerChip blocker={pp.blockedBy ?? "none"} compact />
                    </div>
                    <div className="mt-1.5 num text-[12.5px] font-medium">{pp.currentDose}</div>
                    <div className="mt-0.5 num text-[11px] text-muted-foreground">
                      Week {pp.cycleWeek} of {pp.totalWeeks} · {pp.totalInjections} doses
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary/80"
                        style={{ width: `${(pp.cycleWeek / pp.totalWeeks) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </SectionCard>
      </div>

      {/* Main column */}
      <div className="space-y-5 lg:col-span-8">
        {/* Action items */}
        {activeProtocol && template && (
          <SectionCard
            title="At a glance"
            subtitle="Snapshot of upcoming actions for this patient"
            padded={false}
          >
            <div className="grid grid-cols-2 divide-x divide-border border-y border-border md:grid-cols-4">
              <Stat
                label="Next dose"
                value={relativeDay(activeProtocol.nextDoseAt)}
                hint={fmtDate(activeProtocol.nextDoseAt, "MMM d, h:mm a")}
                icon={Pill}
              />
              <Stat
                label="Next refill"
                value={relativeDay(activeProtocol.nextRefillAt)}
                hint={fmtDate(activeProtocol.nextRefillAt, "MMM d")}
                icon={ClipboardList}
              />
              <Stat
                label="Labs due"
                value={
                  activeProtocol.nextLabDueAt
                    ? relativeDay(activeProtocol.nextLabDueAt)
                    : "—"
                }
                hint={
                  activeProtocol.lastLabAt
                    ? `Last ${fmtDate(activeProtocol.lastLabAt, "MMM d")}`
                    : undefined
                }
                icon={Beaker}
                warning={
                  activeProtocol.nextLabDueAt
                    ? relativeDay(activeProtocol.nextLabDueAt).includes("ago")
                    : false
                }
              />
              <Stat
                label="Next visit"
                value={relativeDay(activeProtocol.nextFollowUpAt)}
                hint={fmtDate(activeProtocol.nextFollowUpAt, "MMM d")}
                icon={CalendarCheck}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[12.5px]">
              <div className="text-muted-foreground">
                Adherence{" "}
                <span
                  className={cn(
                    "num font-semibold",
                    activeProtocol.adherencePct >= 95
                      ? "text-emerald-700"
                      : activeProtocol.adherencePct >= 85
                        ? "text-amber-700"
                        : "text-rose-700"
                  )}
                >
                  {activeProtocol.adherencePct}%
                </span>{" "}
                · Pharmacy <span className="font-medium text-foreground">{pharmacy?.name}</span>
              </div>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <Beaker className="size-3.5" /> Order labs
                </Button>
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <Pill className="size-3.5" /> Refill
                </Button>
              </div>
            </div>
          </SectionCard>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bodyData.length > 1 && (
            <SectionCard
              title="Weight trend"
              subtitle={`Down ${(bodyData[0].weightKg - bodyData[bodyData.length - 1].weightKg).toFixed(1)} kg over ${bodyData.length} months`}
            >
              <TrendLineChart
                data={bodyData.map((b) => ({
                  month: fmtDate(b.measuredAt, "MMM"),
                  weight: Number(b.weightKg.toFixed(1)),
                }))}
                xKey="month"
                yKey="weight"
                yUnit=" kg"
                color="var(--chart-1)"
              />
            </SectionCard>
          )}
          {labs.length > 0 && (
            <SectionCard
              title="HbA1c trend"
              subtitle="Quarterly metabolic panel"
            >
              <TrendLineChart
                data={[
                  { month: "Aug", val: 5.9 },
                  { month: "Nov", val: 5.6 },
                  { month: "Feb", val: 5.4 },
                  { month: "May", val: 5.3 },
                ]}
                xKey="month"
                yKey="val"
                yUnit="%"
                color="var(--chart-2)"
              />
            </SectionCard>
          )}
        </div>

        {/* Open items */}
        {refills.length > 0 && (
          <SectionCard
            title="Open items"
            subtitle="Refill requests, side-effect flags, and unanswered messages"
            padded={false}
          >
            <ul className="divide-y divide-border">
              {refills.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="grid size-8 place-items-center rounded-md bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200">
                      <ClipboardList className="size-4" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium">Refill request</div>
                      <div className="text-[11.5px] text-muted-foreground">
                        Submitted {fmtRelative(r.requestedAt)} via {r.requestedVia}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/queue/refills`}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[12px] hover:bg-muted"
                  >
                    Review <ArrowUpRight className="size-3" />
                  </Link>
                </li>
              ))}
              {checkIns
                .filter((c) => c.flaggedForReview)
                .map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid size-8 place-items-center rounded-md bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200">
                        <Activity className="size-4" />
                      </div>
                      <div>
                        <div className="text-[13px] font-medium">
                          Side-effect check-in flagged ({c.severity})
                        </div>
                        <div className="text-[11.5px] text-muted-foreground">
                          Submitted {fmtRelative(c.submittedAt)}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/queue/side-effects`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[12px] hover:bg-muted"
                    >
                      Review <ArrowUpRight className="size-3" />
                    </Link>
                  </li>
                ))}
              {messages
                .filter((m) => m.unread)
                .map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid size-8 place-items-center rounded-md bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200">
                        <MessageSquare className="size-4" />
                      </div>
                      <div>
                        <div className="text-[13px] font-medium">{m.subject}</div>
                        <div className="text-[11.5px] text-muted-foreground">
                          New message {fmtRelative(m.lastMessageAt)}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/patients/${patient.id}/messages`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[12px] hover:bg-muted"
                    >
                      Open <ArrowUpRight className="size-3" />
                    </Link>
                  </li>
                ))}
            </ul>
          </SectionCard>
        )}

        {/* Recent activity */}
        <SectionCard
          title="Recent activity"
          subtitle="Visits, orders, refills, labs, and messages"
          padded={false}
        >
          <ol className="relative px-4 py-4">
            {[
              ...orders.slice(0, 3).map((o) => ({
                ts: o.signedAt ?? o.createdAt,
                kind: "order" as const,
                icon: Pill,
                color: "emerald",
                title: `Order signed: ${o.peptideName} ${o.dose}`,
                sub: `${o.quantity} · sent to ${pharmacies.find((p) => p.id === o.pharmacyId)?.name}`,
                badge: <OrderStatusBadge status={o.status} />,
              })),
              ...labs.slice(0, 2).map((l) => ({
                ts: l.receivedAt,
                kind: "lab" as const,
                icon: Beaker,
                color: "blue",
                title: `${l.panelName} received`,
                sub: `${l.results.filter((r) => r.flag).length} value(s) flagged`,
                badge: null,
              })),
              ...checkIns.slice(0, 2).map((c) => ({
                ts: c.submittedAt,
                kind: "checkin" as const,
                icon: Activity,
                color: c.flaggedForReview ? "rose" : "emerald",
                title: `Side-effect check-in: ${c.severity}`,
                sub: c.responses.find((r) => r.question.toLowerCase().includes("nausea"))?.answer
                  ? `Nausea ${c.responses.find((r) => r.question.toLowerCase().includes("nausea"))?.answer}`
                  : "Routine check",
                badge: null,
              })),
              ...invoices.slice(0, 2).map((i) => ({
                ts: i.paidAt ?? i.issuedAt,
                kind: "invoice" as const,
                icon: CreditCard,
                color: i.status === "paid" ? "emerald" : i.status === "overdue" ? "rose" : "amber",
                title: `Invoice ${fmtCurrency(i.amount)} — ${i.programName}`,
                sub: i.status === "paid" ? `Paid ${fmtDate(i.paidAt!, "MMM d")}` : `Due ${fmtDate(i.dueAt, "MMM d")}`,
                badge: null,
              })),
              ...appointments.slice(0, 2).map((a) => ({
                ts: a.startAt,
                kind: "appt" as const,
                icon: CalendarCheck,
                color: "violet",
                title: `Appointment scheduled`,
                sub: `${fmtDate(a.startAt, "MMM d, h:mm a")}`,
                badge: null,
              })),
            ]
              .sort((a, b) => (a.ts < b.ts ? 1 : -1))
              .slice(0, 8)
              .map((evt, i) => {
                const Icon = evt.icon;
                return (
                  <li key={i} className="relative flex gap-3 py-2.5">
                    <div className="relative">
                      <div
                        className={cn(
                          "grid size-7 place-items-center rounded-md ring-1 ring-inset",
                          evt.color === "emerald" &&
                            "bg-emerald-50 text-emerald-700 ring-emerald-200",
                          evt.color === "rose" && "bg-rose-50 text-rose-700 ring-rose-200",
                          evt.color === "amber" && "bg-amber-50 text-amber-800 ring-amber-200",
                          evt.color === "blue" && "bg-blue-50 text-blue-700 ring-blue-200",
                          evt.color === "violet" && "bg-violet-50 text-violet-700 ring-violet-200"
                        )}
                      >
                        <Icon className="size-3.5" />
                      </div>
                      {i < 7 && (
                        <span className="absolute left-1/2 top-7 h-[calc(100%-12px)] w-px -translate-x-1/2 bg-border" />
                      )}
                    </div>
                    <div className="flex-1 pb-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[13px] font-medium">{evt.title}</div>
                        {evt.badge}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground">
                        {evt.sub} · {fmtRelative(evt.ts)}
                      </div>
                    </div>
                  </li>
                );
              })}
          </ol>
        </SectionCard>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  warning,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  warning?: boolean;
}) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className={cn("mt-0.5 text-[16px] font-semibold tabular-nums", warning && "text-rose-700")}>
        {value}
      </div>
      {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}
