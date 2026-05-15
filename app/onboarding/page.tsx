"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Check, Building2, Users, Pill, Sparkles, FlaskConical } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, title: "Clinic profile", icon: Building2 },
  { id: 2, title: "Team", icon: Users },
  { id: 3, title: "Protocols", icon: Pill },
  { id: 4, title: "Pharmacies", icon: FlaskConical },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3.5">
          <Logo size="sm" />
          <Link
            href="/cockpit"
            className="text-[12.5px] text-muted-foreground hover:text-foreground"
          >
            Skip & explore demo →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {/* Stepper */}
        <ol className="mb-10 flex items-center justify-between">
          {steps.map((s, i) => {
            const done = step > s.id;
            const active = step === s.id;
            const Icon = s.icon;
            return (
              <li key={s.id} className="flex flex-1 items-center">
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "grid size-9 place-items-center rounded-full text-[13px] font-semibold transition-colors",
                      done
                        ? "bg-emerald-500 text-white"
                        : active
                          ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                          : "bg-muted text-muted-foreground"
                    )}
                  >
                    {done ? <Check className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <div className="hidden md:block">
                    <div className="num text-[10.5px] uppercase tracking-wider text-muted-foreground">
                      Step {s.id}
                    </div>
                    <div className={cn("text-[12.5px] font-medium", active && "text-foreground")}>
                      {s.title}
                    </div>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={cn(
                      "mx-2 h-px flex-1 md:mx-4",
                      done ? "bg-emerald-500/60" : "bg-border"
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* Content */}
        <div className="rounded-2xl border border-border bg-card p-7">
          {step === 1 && <StepClinic />}
          {step === 2 && <StepTeam />}
          {step === 3 && <StepProtocols />}
          {step === 4 && <StepPharmacy />}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <Button
            variant="outline"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="gap-1.5"
          >
            <ArrowLeft className="size-3.5" /> Back
          </Button>
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)} className="gap-1.5">
              Continue <ArrowRight className="size-3.5" />
            </Button>
          ) : (
            <Link
              href="/cockpit"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Sparkles className="size-3.5" /> Finish & explore demo
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}

function StepClinic() {
  return (
    <div>
      <h2 className="text-[20px] font-semibold tracking-tight">Tell us about your clinic</h2>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        We&apos;ll use this for patient-facing branding and pharmacy packets.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Clinic name" placeholder="Vital Health & Wellness Co." />
        <Field label="Phone" placeholder="(512) 555-1000" />
        <Field label="Address" placeholder="1840 Burnet Rd, Suite 200" className="sm:col-span-2" />
        <Field label="City" placeholder="Austin" />
        <Field label="State" placeholder="TX" />
        <Field label="Patient-facing URL" placeholder="portal.vitalhw.com" className="sm:col-span-2" />
      </div>
    </div>
  );
}

function StepTeam() {
  return (
    <div>
      <h2 className="text-[20px] font-semibold tracking-tight">Invite your team</h2>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        Add providers, MAs, front desk, and billing staff. You can change roles later.
      </p>
      <div className="mt-6 space-y-2">
        {[
          { email: "marcus.reed@vitalhw.com", role: "Provider" },
          { email: "amanda.torres@vitalhw.com", role: "Medical Assistant" },
          { email: "jenny.park@vitalhw.com", role: "Front Desk" },
        ].map((u) => (
          <div
            key={u.email}
            className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2.5"
          >
            <input
              defaultValue={u.email}
              className="flex-1 bg-transparent text-[13px] outline-none"
            />
            <select
              defaultValue={u.role}
              className="rounded-md border border-border bg-background px-2 py-1 text-[12.5px]"
            >
              <option>Provider</option>
              <option>Medical Assistant</option>
              <option>Front Desk</option>
              <option>Billing</option>
            </select>
          </div>
        ))}
        <button className="w-full rounded-md border border-dashed border-border px-3 py-2.5 text-[12.5px] text-muted-foreground hover:bg-muted/40">
          + Add another invite
        </button>
      </div>
    </div>
  );
}

function StepProtocols() {
  const templates = [
    "Semaglutide Weight Management",
    "Tirzepatide Weight Management",
    "Sermorelin Longevity",
    "BPC-157 + TB-500 Recovery",
    "NAD+ Cellular Energy",
    "Ipamorelin / CJC-1295 Combo",
  ];
  return (
    <div>
      <h2 className="text-[20px] font-semibold tracking-tight">Pick your starter protocols</h2>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        We&apos;ll add these as protocol templates you can customize. Pick what you offer today;
        add more anytime.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {templates.map((t, i) => (
          <label
            key={t}
            className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border bg-background px-3 py-2.5 hover:bg-muted/40"
          >
            <input type="checkbox" defaultChecked={i < 4} className="mt-0.5 size-4 rounded" />
            <div>
              <div className="text-[13.5px] font-medium">{t}</div>
              <div className="text-[11.5px] text-muted-foreground">
                Default dosing, refill gates, consent template included
              </div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

function StepPharmacy() {
  return (
    <div>
      <h2 className="text-[20px] font-semibold tracking-tight">Your pharmacy partners</h2>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        We&apos;ll preload our verified directory. Add or remove anytime.
      </p>
      <div className="mt-6 space-y-2">
        {[
          { name: "Empower Pharmacy", type: "503B", city: "Houston, TX" },
          { name: "Olympia Pharmacy", type: "503A", city: "Tampa, FL" },
          { name: "Strive Pharmacy", type: "503A", city: "Gilbert, AZ" },
        ].map((p) => (
          <label
            key={p.name}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-background px-3 py-2.5 hover:bg-muted/40"
          >
            <input type="checkbox" defaultChecked className="mt-1 size-4 rounded" />
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-medium">{p.name}</span>
                <span className="inline-flex h-4 items-center rounded-sm bg-violet-50 px-1 text-[10px] font-medium text-violet-700 ring-1 ring-inset ring-violet-200">
                  {p.type}
                </span>
              </div>
              <div className="text-[11.5px] text-muted-foreground">{p.city}</div>
            </div>
          </label>
        ))}
      </div>

      <div className="mt-6 rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-[12.5px] text-foreground/85">
        <Sparkles className="-mt-0.5 mr-1 inline size-3.5 text-primary" />
        Your account starts in <span className="font-medium">demo mode</span> with 25 sample
        patients so your team can practice. Toggle off when you&apos;re ready to onboard real
        patients.
      </div>
    </div>
  );
}

function Field({
  label,
  placeholder,
  className,
}: {
  label: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-[12px] font-medium text-muted-foreground">{label}</label>
      <input
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}
