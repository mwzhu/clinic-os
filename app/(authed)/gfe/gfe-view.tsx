import Link from "next/link";
import {
  ClipboardCheck,
  ShieldAlert,
  CalendarClock,
  CircleCheck,
  Ban,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { PatientCell } from "@/components/clinical/patient-cell";
import { getPatient, getUser } from "@/lib/mock-data";
import { gfeExams } from "@/lib/mock-ops";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { GfeStatus } from "@/lib/types";

const statusMeta: Record<
  GfeStatus,
  { label: string; tone: string; blocked: boolean }
> = {
  completed: {
    label: "Completed",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    blocked: false,
  },
  scheduled: {
    label: "Scheduled",
    tone: "bg-blue-50 text-blue-700 ring-blue-200",
    blocked: false,
  },
  not_started: {
    label: "Not started",
    tone: "bg-zinc-100 text-zinc-700 ring-zinc-200",
    blocked: true,
  },
  expired: {
    label: "Expired",
    tone: "bg-rose-50 text-rose-700 ring-rose-200",
    blocked: true,
  },
};

export function GfeView() {
  const completed = gfeExams.filter((g) => g.status === "completed").length;
  const blocked = gfeExams.filter((g) => statusMeta[g.status].blocked).length;
  const scheduled = gfeExams.filter((g) => g.status === "scheduled").length;

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Good Faith Exams"
        description="A Good Faith Exam must be on file before a patient receives treatment. Services flagged 'requires GFE' stay blocked until a valid exam exists."
      />

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-3">
        <StatTile icon={CircleCheck} tone="emerald" label="Valid exams" value={completed} />
        <StatTile icon={CalendarClock} tone="blue" label="Scheduled" value={scheduled} />
        <StatTile icon={ShieldAlert} tone="rose" label="Treatment blocked" value={blocked} />
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-2.5 text-[13px] font-semibold">
          Exam status by patient
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <th className="h-9 px-3 pl-4 text-left font-medium">Patient</th>
                <th className="h-9 px-3 text-left font-medium">Status</th>
                <th className="h-9 px-3 text-left font-medium">Provider</th>
                <th className="h-9 px-3 text-left font-medium">Completed</th>
                <th className="h-9 px-3 text-left font-medium">Expires</th>
                <th className="h-9 px-3 text-left font-medium">Eligible services</th>
                <th className="h-9 px-3 pr-4 text-right font-medium">Treatment</th>
              </tr>
            </thead>
            <tbody>
              {gfeExams.map((g) => {
                const patient = getPatient(g.patientId);
                const provider = g.providerUserId ? getUser(g.providerUserId) : null;
                const meta = statusMeta[g.status];
                if (!patient) return null;
                return (
                  <tr
                    key={g.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-muted/40"
                  >
                    <td className="px-3 py-2.5 pl-4">
                      <PatientCell patient={patient} size="sm" />
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          "inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset",
                          meta.tone
                        )}
                      >
                        <ClipboardCheck className="size-3" />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {provider?.name ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {g.completedAt ? fmtDate(g.completedAt, "MMM d, yyyy") : "—"}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2.5",
                        g.status === "expired"
                          ? "font-medium text-rose-600"
                          : "text-muted-foreground"
                      )}
                    >
                      {g.expiresAt ? fmtDate(g.expiresAt, "MMM d, yyyy") : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      {g.eligibleServices.length ? (
                        <div className="flex flex-wrap gap-1">
                          {g.eligibleServices.map((s) => (
                            <span
                              key={s}
                              className="rounded bg-muted px-1.5 py-px text-[10.5px] text-muted-foreground"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[12px] text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 pr-4 text-right">
                      {meta.blocked ? (
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-rose-600">
                          <Ban className="size-3.5" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11.5px] text-emerald-700">
                          <CircleCheck className="size-3.5" /> Cleared
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 text-[12px] text-muted-foreground">
        Need a GFE?{" "}
        <Link href="/schedule" className="text-primary hover:underline">
          Schedule an exam
        </Link>{" "}
        or assign one from the patient chart.
      </p>
    </div>
  );
}
