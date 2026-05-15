import { notFound } from "next/navigation";
import { Download, FileText, Image as ImageIcon, FilePlus, Upload } from "lucide-react";
import { getPatient } from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";

const documents = [
  {
    id: "d_1",
    kind: "consent",
    name: "GLP-1 / Semaglutide Informed Consent — signed",
    date: "2025-09-08T11:32:00Z",
    size: "84 KB",
    icon: FileText,
  },
  {
    id: "d_2",
    kind: "lab",
    name: "CMP + Lipid Panel — Feb 2026",
    date: "2026-02-17T14:00:00Z",
    size: "412 KB",
    icon: FileText,
  },
  {
    id: "d_3",
    kind: "intake",
    name: "New Patient Intake — completed",
    date: "2025-09-05T10:15:00Z",
    size: "1.2 MB",
    icon: FileText,
  },
  {
    id: "d_4",
    kind: "photo",
    name: "Baseline photo set — 4 images",
    date: "2025-09-08T11:00:00Z",
    size: "8.4 MB",
    icon: ImageIcon,
  },
  {
    id: "d_5",
    kind: "packet",
    name: "Pharmacy packet — Apr 2026 refill",
    date: "2026-04-10T14:25:00Z",
    size: "164 KB",
    icon: FileText,
  },
];

export default async function PatientDocuments({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Documents</h2>
          <p className="text-[12.5px] text-muted-foreground">
            Encrypted at rest on S3 with SSE-KMS · Signed URLs expire after 15 minutes
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Upload className="size-3.5" /> Upload
          </Button>
          <Button size="sm" className="gap-1.5">
            <FilePlus className="size-3.5" /> Generate chart export
          </Button>
        </div>
      </div>

      <SectionCard title="All documents" padded={false}>
        <ul className="divide-y divide-border">
          {documents.map((d) => {
            const Icon = d.icon;
            return (
              <li
                key={d.id}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <div className="text-[13px] font-medium">{d.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      Added {fmtDate(d.date, "MMM d, yyyy")} · {fmtRelative(d.date)} · {d.size}
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <Download className="size-3.5" /> Download
                </Button>
              </li>
            );
          })}
        </ul>
      </SectionCard>
    </div>
  );
}
