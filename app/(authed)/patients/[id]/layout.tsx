import { notFound } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Sparkles,
  StickyNote,
  ChevronRight,
} from "lucide-react";
import {
  getPatient,
  getPatientProtocols,
  getProtocolTemplate,
  users,
} from "@/lib/mock-data";
import { fmtDate } from "@/lib/format";
import { PatientAvatar } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { Button } from "@/components/ui/button";
import { PatientTabs } from "./patient-tabs";

export default async function PatientLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();

  const activeProtocols = getPatientProtocols(patient.id).filter((p) => p.status === "active");
  const primaryProvider = users.find((u) => u.id === patient.primaryProviderId);

  return (
    <div className="flex min-h-full flex-col">
      {/* Patient header */}
      <div className="border-b border-border bg-card/40 backdrop-blur">
        <div className="px-6 py-4 lg:px-8">
          <Link
            href="/patients"
            className="mb-3 inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3" /> Patients
            <ChevronRight className="size-3 opacity-60" />
            <span>
              {patient.firstName} {patient.lastName}
            </span>
          </Link>

          <div className="flex flex-wrap items-start gap-4">
            <PatientAvatar patient={patient} size="lg" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <h1 className="text-[20px] font-semibold tracking-tight">
                  {patient.firstName} {patient.lastName}
                </h1>
                <span className="text-[12px] text-muted-foreground">
                  {patient.pronouns} · {patient.age}y · <span className="capitalize">{patient.sex}</span>
                </span>
                <span className="num font-mono text-[11.5px] text-muted-foreground">
                  · {patient.mrn}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {patient.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {patient.phone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {patient.city}, {patient.state}
                </span>
                <span>
                  DOB <span className="num">{fmtDate(patient.dob, "MMM d, yyyy")}</span>
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {activeProtocols.map((pp) => {
                  const t = getProtocolTemplate(pp.templateId)!;
                  return <ProtocolPill key={pp.id} name={t.shortName} category={t.category} />;
                })}
                {primaryProvider && (
                  <span className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 text-[11.5px] text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-foreground/40" />
                    {primaryProvider.name}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button variant="outline" size="sm" className="gap-1.5">
                <StickyNote className="size-3.5" />
                New Note
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5">
                <PlusCircle className="size-3.5" />
                New Order
              </Button>
              <Button size="sm" className="gap-1.5">
                <Sparkles className="size-3.5" />
                Start Protocol
              </Button>
            </div>
          </div>

          {patient.allergies.length > 0 && (
            <div className="mt-3 flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-[12.5px] dark:border-rose-900 dark:bg-rose-950/40">
              <AlertTriangle className="size-3.5 text-rose-600 dark:text-rose-400" />
              <span className="font-medium text-rose-800 dark:text-rose-200">Allergies:</span>
              <span className="text-rose-700 dark:text-rose-300">
                {patient.allergies.join(" · ")}
              </span>
            </div>
          )}
        </div>

        <PatientTabs patientId={patient.id} />
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
}
