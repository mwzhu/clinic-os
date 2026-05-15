import { CheckCircle2, FileText, ChevronRight, Edit3 } from "lucide-react";
import { intakeForms, consentTemplates } from "@/lib/mock-data";
import { fmtDate } from "@/lib/format";

export default function PortalForms() {
  const pending = [
    {
      id: "f1",
      kind: "intake" as const,
      name: "Monthly Follow-Up Survey",
      due: "Tomorrow",
      time: "5 min",
    },
  ];
  const completed = [
    {
      id: "c1",
      kind: "consent" as const,
      name: "GLP-1 / Semaglutide Informed Consent",
      date: "2025-09-08T11:32:00Z",
    },
    {
      id: "c2",
      kind: "intake" as const,
      name: "New Patient Intake",
      date: "2025-09-05T10:15:00Z",
    },
    {
      id: "c3",
      kind: "consent" as const,
      name: "General Peptide Therapy Consent",
      date: "2025-09-08T11:30:00Z",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Forms</h1>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">
          Intake, consents, and follow-ups in one place.
        </p>
      </div>

      {pending.length > 0 && (
        <div>
          <h2 className="mb-2 text-[12.5px] font-medium uppercase tracking-wider text-muted-foreground">
            Action required
          </h2>
          <div className="space-y-2">
            {pending.map((p) => (
              <a
                key={p.id}
                href="#"
                className="flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-4 hover:bg-primary/10"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary">
                    <Edit3 className="size-5" />
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold">{p.name}</div>
                    <div className="text-[12px] text-muted-foreground">
                      Due {p.due} · {p.time}
                    </div>
                  </div>
                </div>
                <ChevronRight className="size-4 text-primary" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-2 text-[12.5px] font-medium uppercase tracking-wider text-muted-foreground">
          Completed
        </h2>
        <div className="rounded-2xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {completed.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="size-4" />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-medium">{c.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      Submitted {fmtDate(c.date, "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
                <button className="text-[12px] text-muted-foreground hover:text-foreground">
                  View
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
