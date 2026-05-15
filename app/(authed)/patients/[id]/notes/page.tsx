import { notFound } from "next/navigation";
import { FileText, Lock, Plus, Sparkles } from "lucide-react";
import { getPatient, users } from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const notes = (patientId: string) => [
  {
    id: "n_1",
    patientId,
    title: "Follow-Up Visit — Week 32",
    visitType: "Follow-Up",
    authorUserId: "u_1",
    signedAt: "2026-04-12T14:30:00Z",
    locked: true,
    soap: {
      s: "Patient reports continued weight loss, down 2.3 lb since last visit (total -41 lb from baseline). Energy stable, sleep good. No nausea this cycle. Compliance excellent.",
      o: "Vitals stable. BMI 25.0 (from 32.1 at baseline). BP 118/76. Heart rate 68. Patient appears well, no concerning findings.",
      a: "Successful weight management response to semaglutide 1.0 mg weekly. On track for goal weight of 65 kg.",
      p: "Continue 1.0 mg weekly. Repeat CMP and HbA1c at 6-month mark. Follow-up in 4 weeks.",
    },
  },
  {
    id: "n_2",
    patientId,
    title: "Follow-Up Visit — Week 28",
    visitType: "Follow-Up",
    authorUserId: "u_1",
    signedAt: "2026-03-15T15:00:00Z",
    locked: true,
    soap: {
      s: "Patient feels great. No GI side effects. Down 3.1 lb since last visit.",
      o: "BP 120/78. HR 70. Weight 70.5 kg, BMI 26.3.",
      a: "Continued positive response.",
      p: "Continue current dose. Next visit 4 wks.",
    },
  },
];

export default async function PatientNotes({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();

  const patientNotes = notes(patient.id);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Notes</h2>
          <p className="text-[12.5px] text-muted-foreground">
            {patientNotes.length} signed notes · All locked entries are append-only with addenda
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Sparkles className="size-3.5" /> AI draft from last visit
          </Button>
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Note
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {patientNotes.map((n) => {
          const author = users.find((u) => u.id === n.authorUserId);
          return (
            <SectionCard
              key={n.id}
              title={
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground" />
                  <span>{n.title}</span>
                  {n.locked && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                      <Lock className="size-2.5" /> Locked
                    </span>
                  )}
                </div>
              }
              subtitle={
                <span>
                  Signed {fmtDate(n.signedAt, "MMM d, yyyy 'at' h:mm a")} ·{" "}
                  {fmtRelative(n.signedAt)} · {author?.name}
                </span>
              }
              action={
                <div className="flex items-center gap-1.5">
                  <Avatar className="size-6">
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[10px]">
                      {author?.initials}
                    </AvatarFallback>
                  </Avatar>
                  <Button variant="outline" size="sm" className="h-7 text-[12px]">
                    Add addendum
                  </Button>
                </div>
              }
            >
              <div className="grid grid-cols-1 gap-3 text-[13px] md:grid-cols-2">
                <Section letter="S" label="Subjective" body={n.soap.s} />
                <Section letter="O" label="Objective" body={n.soap.o} />
                <Section letter="A" label="Assessment" body={n.soap.a} />
                <Section letter="P" label="Plan" body={n.soap.p} />
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}

function Section({ letter, label, body }: { letter: string; label: string; body: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        <span className="grid size-5 place-items-center rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
          {letter}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <p className="text-[13px] leading-relaxed text-foreground/90">{body}</p>
    </div>
  );
}
