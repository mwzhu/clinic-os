import {
  Check,
  AlertCircle,
  ChevronRight,
  Pill,
  Calendar,
  Beaker,
  Activity,
  CreditCard,
  Package,
  ClipboardCheck,
} from "lucide-react";
import {
  getPatientProtocols,
  getProtocolTemplate,
  patients,
  pharmacies,
} from "@/lib/mock-data";
import { fmtDate, relativeDay } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function RefillRequest() {
  const me = patients[0];
  const protocol = getPatientProtocols(me.id)[0]!;
  const template = getProtocolTemplate(protocol.templateId)!;
  const pharmacy = pharmacies.find((p) => p.id === protocol.pharmacyId);

  // Mock gates
  const gates = [
    { icon: Beaker, label: "Labs are current", detail: "Last CMP Feb 15 — within window", ok: true },
    { icon: Calendar, label: "Recent follow-up visit", detail: "Last visit Apr 12", ok: true },
    {
      icon: Activity,
      label: "Side-effect check-in done",
      detail: "Submit your weekly check-in",
      ok: false,
    },
    { icon: CreditCard, label: "Account in good standing", detail: "All invoices current", ok: true },
    {
      icon: Package,
      label: "Pharmacy can ship in time",
      detail: pharmacy ? `${pharmacy.name} stocked` : "Stocked",
      ok: true,
    },
  ];

  const allOk = gates.every((g) => g.ok);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Request a refill</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          We&apos;ll check a few things before sending your refill request to your provider.
        </p>
      </div>

      {/* Current protocol */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
          For protocol
        </div>
        <div className="mt-1 flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
            <Pill className="size-4" />
          </div>
          <div>
            <div className="text-[14px] font-semibold">{template.name}</div>
            <div className="num text-[12px] text-muted-foreground">
              {protocol.currentDose} · Next due {fmtDate(protocol.nextRefillAt, "MMM d")}
            </div>
          </div>
        </div>
      </div>

      {/* Gates */}
      <div className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <div className="text-[14px] font-semibold">Refill readiness</div>
          <div className="text-[11.5px] text-muted-foreground">
            {gates.filter((g) => g.ok).length} of {gates.length} ready
          </div>
        </div>
        <ul className="divide-y divide-border">
          {gates.map((g) => {
            const Icon = g.icon;
            return (
              <li key={g.label} className="flex items-start gap-3 px-4 py-3.5">
                <div
                  className={cn(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full",
                    g.ok ? "bg-emerald-500 text-white" : "bg-amber-100 text-amber-800"
                  )}
                >
                  {g.ok ? <Check className="size-4" /> : <AlertCircle className="size-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13.5px] font-medium">{g.label}</div>
                    {!g.ok && (
                      <a
                        href="/portal/check-in"
                        className="inline-flex items-center gap-0.5 text-[12px] text-primary hover:underline"
                      >
                        Resolve <ChevronRight className="size-3" />
                      </a>
                    )}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-muted-foreground">{g.detail}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Notes */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <label className="text-[13px] font-semibold">
          Anything we should know? <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <textarea
          rows={3}
          placeholder="Side effects, dose questions, schedule preferences…"
          className="mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <Button size="lg" disabled={!allOk} className="w-full gap-2">
        <ClipboardCheck className="size-4" />
        {allOk ? "Submit refill request" : "Complete pending items first"}
      </Button>
      <p className="text-center text-[11.5px] text-muted-foreground">
        Your provider reviews requests within 1 business day.
      </p>
    </div>
  );
}
