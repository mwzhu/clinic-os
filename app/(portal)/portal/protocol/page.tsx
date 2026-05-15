import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  FileText,
  Pill,
  Sparkles,
  Syringe,
  TrendingUp,
} from "lucide-react";
import {
  getPatientProtocols,
  getProtocolTemplate,
  patients,
  pharmacies,
} from "@/lib/mock-data";
import { fmtDate, relativeDay } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function MyProtocol() {
  const me = patients[0];
  const protocol = getPatientProtocols(me.id)[0];
  if (!protocol) return null;
  const template = getProtocolTemplate(protocol.templateId)!;
  const pharmacy = pharmacies.find((p) => p.id === protocol.pharmacyId);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">My protocol</h1>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">{template.name}</p>
      </div>

      {/* Protocol summary */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-[12px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <Sparkles className="size-3" /> Active
          </span>
          <span className="text-[11.5px] text-muted-foreground">
            v{template.version} · Started {fmtDate(protocol.startedAt, "MMM d, yyyy")}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Current dose" value={protocol.currentDose} />
          <Stat label="Frequency" value={template.defaultFrequency} />
          <Stat label="Route" value={template.defaultRoute} />
          <Stat
            label="Week"
            value={`${protocol.cycleWeek} / ${protocol.totalWeeks}`}
          />
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${(protocol.cycleWeek / protocol.totalWeeks) * 100}%` }}
          />
        </div>
      </div>

      {/* Upcoming */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[14px] font-semibold">Upcoming</div>
        <ul className="mt-3 space-y-2.5">
          <UpcomingItem
            icon={Pill}
            color="emerald"
            label="Next injection"
            primary={relativeDay(protocol.nextDoseAt)}
            secondary={fmtDate(protocol.nextDoseAt, "EEE, MMM d 'at' h:mm a")}
          />
          <UpcomingItem
            icon={Pill}
            color="blue"
            label="Refill window opens"
            primary={relativeDay(protocol.nextRefillAt)}
            secondary={fmtDate(protocol.nextRefillAt, "EEE, MMM d")}
          />
          <UpcomingItem
            icon={Calendar}
            color="violet"
            label="Next visit"
            primary={relativeDay(protocol.nextFollowUpAt)}
            secondary={fmtDate(protocol.nextFollowUpAt, "EEE, MMM d")}
          />
        </ul>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/portal/refill"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 transition-shadow hover:shadow-sm"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
            <Pill className="size-4" />
          </div>
          <span className="text-[13px] font-medium">Request refill</span>
        </Link>
        <Link
          href="#"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 transition-shadow hover:shadow-sm"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-violet-50 text-violet-700">
            <Syringe className="size-4" />
          </div>
          <span className="text-[13px] font-medium">Log injection</span>
        </Link>
      </div>

      {/* Recent injections */}
      <div className="rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <span className="text-[14px] font-semibold">Recent injections</span>
          <Link
            href="#"
            className="inline-flex items-center gap-0.5 text-[12px] text-muted-foreground hover:text-foreground"
          >
            View all <ChevronRight className="size-3.5" />
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, i) => {
            const date = new Date(2026, 4, 11 - i * 7);
            return (
              <li key={i} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Syringe className="size-4" />
                  </div>
                  <div>
                    <div className="num text-[13px] font-medium">
                      {fmtDate(date.toISOString(), "EEE, MMM d")}
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">
                      {protocol.currentDose} · {template.defaultRoute}
                    </div>
                  </div>
                </div>
                <span className="text-[12px] text-muted-foreground">
                  Site: {["L thigh", "R thigh", "L abd", "R abd"][i]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Pharmacy + protocol docs */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[14px] font-semibold">Pharmacy & protocol</div>
        <div className="mt-3 grid gap-2 text-[13px]">
          <Row label="Pharmacy" value={pharmacy?.name} />
          <Row label="Location" value={`${pharmacy?.city}, ${pharmacy?.state}`} />
          <Row label="Pharmacy type" value={pharmacy?.type.toUpperCase()} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <FileText className="size-3.5" /> Protocol PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <FileText className="size-3.5" /> Injection guide
          </Button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="num mt-0.5 text-[14px] font-semibold">{value}</div>
    </div>
  );
}

function UpcomingItem({
  icon: Icon,
  color,
  label,
  primary,
  secondary,
}: {
  icon: React.ComponentType<{ className?: string }>;
  color: "emerald" | "blue" | "violet";
  label: string;
  primary: string;
  secondary: string;
}) {
  const cm = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
  }[color];
  return (
    <li className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={`grid size-9 place-items-center rounded-lg ${cm}`}>
          <Icon className="size-4" />
        </div>
        <div>
          <div className="text-[13px] font-medium">{label}</div>
          <div className="num text-[11.5px] text-muted-foreground">{secondary}</div>
        </div>
      </div>
      <span className="text-[12.5px] font-medium">{primary}</span>
    </li>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-border/60 py-1.5 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
