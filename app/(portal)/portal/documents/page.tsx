import { Download, FileText, Image as ImageIcon, FilePlus, Lock } from "lucide-react";
import { fmtDate } from "@/lib/format";

const docs = [
  {
    id: "1",
    name: "GLP-1 / Semaglutide Informed Consent — signed",
    kind: "consent",
    date: "2025-09-08T11:32:00Z",
    size: "84 KB",
  },
  {
    id: "2",
    name: "Comprehensive Metabolic Panel — Feb 2026",
    kind: "lab",
    date: "2026-02-17T14:00:00Z",
    size: "412 KB",
  },
  {
    id: "3",
    name: "Lipid Panel — Feb 2026",
    kind: "lab",
    date: "2026-02-17T14:00:00Z",
    size: "186 KB",
  },
  {
    id: "4",
    name: "Protocol Summary — Semaglutide Weight Management",
    kind: "protocol",
    date: "2025-09-08T11:00:00Z",
    size: "108 KB",
  },
  {
    id: "5",
    name: "Baseline photos & measurements",
    kind: "photo",
    date: "2025-09-08T11:00:00Z",
    size: "8.4 MB",
  },
];

export default function PortalDocuments() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Documents</h1>
          <p className="mt-0.5 text-[13.5px] text-muted-foreground">
            Your records, encrypted and accessible whenever you need them.
          </p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-[12px] hover:bg-muted">
          <FilePlus className="size-3.5" /> Request full export
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        <ul className="divide-y divide-border">
          {docs.map((d) => {
            const Icon = d.kind === "photo" ? ImageIcon : FileText;
            return (
              <li
                key={d.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium">{d.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      {fmtDate(d.date, "MMM d, yyyy")} · {d.size}
                    </div>
                  </div>
                </div>
                <button className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                  <Download className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-center text-[11px] text-muted-foreground">
        <Lock className="-mt-0.5 mr-0.5 inline size-3" /> Documents are encrypted at rest with
        AES-256 and accessed via expiring signed URLs.
      </p>
    </div>
  );
}
