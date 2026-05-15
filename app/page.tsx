import Link from "next/link";
import {
  ArrowRight,
  Check,
  Shield,
  Sparkles,
  ClipboardCheck,
  Pill,
  Activity,
  BarChart3,
  Boxes,
  ArrowUpRight,
  FlaskConical,
  Stethoscope,
  Users,
  Lock,
  PlayCircle,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";

export default function MarketingHome() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <Hero />
      <SocialProof />
      <FourWorkflows />
      <Cockpit />
      <Differentiators />
      <Compliance />
      <Pricing />
      <Cta />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo size="sm" />
        </Link>
        <nav className="hidden gap-1 md:flex">
          {["Product", "Workflows", "Compliance", "Pricing"].map((l) => (
            <a
              key={l}
              href={`#${l.toLowerCase()}`}
              className="rounded-md px-3 py-1.5 text-[13.5px] text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link
            href="/login"
            className="rounded-md px-3 py-1.5 text-[13px] text-muted-foreground hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            href="/cockpit"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13px] font-medium text-primary-foreground hover:opacity-90"
          >
            View demo <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero-gradient relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-[11.5px] font-medium text-primary">
            <Sparkles className="size-3" />
            Now in pilot with 12 clinics
          </span> */}
          <h1 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-tight sm:text-[56px] lg:text-[64px]">
            Run your peptide clinic
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              without spreadsheets.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">
            Beacon Health is the protocol-first operating system for peptide clinics. Charting, refills,
            pharmacy, inventory, labs, payments, and patient portal — in one HIPAA-ready system
            built for cash-pay medicine.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/cockpit"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[14px] font-medium text-primary-foreground shadow-sm hover:opacity-90"
            >
              View staff demo <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/portal"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-2.5 text-[14px] font-medium hover:bg-muted"
            >
              <PlayCircle className="size-4" /> View patient portal
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-4 text-[11.5px] text-muted-foreground">
            <span>SOC 2 Type I (in progress)</span>
            <span>·</span>
            <span>9 of 9 vendor BAAs signed</span>
            <span>·</span>
            <span>HIPAA-architected from day one</span>
          </div>
        </div>

        {/* Mock screenshot frame */}
        <div className="relative mx-auto mt-12 max-w-5xl">
          <div className="absolute -inset-x-4 -inset-y-2 rounded-2xl bg-gradient-to-b from-primary/12 to-transparent blur-xl" />
          <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-4 py-2.5">
              <div className="size-2.5 rounded-full bg-rose-400/70" />
              <div className="size-2.5 rounded-full bg-amber-400/70" />
              <div className="size-2.5 rounded-full bg-emerald-400/70" />
              <div className="ml-3 num text-[11px] text-muted-foreground">
                app.beacon.health/cockpit
              </div>
            </div>
            <div className="aspect-[16/9] bg-gradient-to-br from-emerald-50/40 via-background to-blue-50/40">
              <CockpitMock />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CockpitMock() {
  return (
    <div className="h-full p-6">
      <div className="mb-4">
        <div className="h-eyebrow mb-1">Protocol cockpit</div>
        <div className="text-[16px] font-semibold">Who needs action today?</div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[
          { label: "Labs overdue", count: 4, tone: "rose" },
          { label: "Follow-up due", count: 1, tone: "amber" },
          { label: "Payment due", count: 1, tone: "amber" },
          { label: "Side-effect", count: 1, tone: "rose" },
          { label: "Inventory low", count: 1, tone: "blue" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-md border border-border bg-card px-3 py-2.5"
          >
            <div className="text-[9.5px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="num text-[18px] font-semibold">{s.count}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-md border border-border bg-card">
        {["Jessica Morgan · Semaglutide WM", "Sarah Kim · Semaglutide WM", "William Lee · Ipa/CJC", "James Wilson · Semaglutide WM"].map((row, i) => (
          <div
            key={row}
            className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-border px-3 py-2 last:border-0 text-[12px]"
          >
            <div>{row}</div>
            <span
              className={`inline-flex h-5 items-center rounded-md px-1.5 text-[10.5px] font-medium ring-1 ring-inset ${
                ["bg-rose-50 text-rose-700 ring-rose-200", "bg-amber-50 text-amber-800 ring-amber-200", "bg-rose-50 text-rose-700 ring-rose-200", "bg-blue-50 text-blue-700 ring-blue-200"][i]
              }`}
            >
              {["Labs overdue", "Side-effect flag", "Labs overdue", "Inventory low"][i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SocialProof() {
  return (
    <section className="border-y border-border bg-muted/20 py-7">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center text-[11.5px] uppercase tracking-[0.12em] text-muted-foreground">
          Built with input from 18 peptide clinics across 9 states
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-muted-foreground/70">
          {["VITAL HEALTH", "PEPTIDE WELLNESS", "LONGEVITY MD", "RESTORE CLINIC", "OPTIMAL RX", "AEGIS MEDICAL"].map(
            (n) => (
              <span key={n} className="text-[14px] font-semibold tracking-wider">
                {n}
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}

function FourWorkflows() {
  const workflows = [
    {
      icon: ClipboardCheck,
      title: "Run protocols",
      desc: "Charting, templates, consents, dose titration, and refill gates — all from the same Protocol Cockpit.",
      tone: "emerald",
    },
    {
      icon: Pill,
      title: "Control meds",
      desc: "Compounding pharmacy packets via secure fax, lot-level inventory traceability, and patient-to-lot linkage.",
      tone: "blue",
    },
    {
      icon: Activity,
      title: "Keep patients moving",
      desc: "Patient portal with secure messaging, side-effect check-ins, lab review, and cash-pay billing.",
      tone: "violet",
    },
    {
      icon: BarChart3,
      title: "See the business",
      desc: "MRR, refills due, labs overdue, inventory aging, conversion, churn risk — in one owner dashboard.",
      tone: "amber",
    },
  ];

  return (
    <section id="workflows" className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">The four workflows</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            One system. Four workflows. <br />
            <span className="text-muted-foreground">Zero spreadsheets.</span>
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {workflows.map((w) => {
            const Icon = w.icon;
            const toneClass = {
              emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
              blue: "bg-blue-50 text-blue-700 ring-blue-200",
              violet: "bg-violet-50 text-violet-700 ring-violet-200",
              amber: "bg-amber-50 text-amber-800 ring-amber-200",
            }[w.tone];
            return (
              <div
                key={w.title}
                className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <div className={`grid size-11 place-items-center rounded-xl ring-1 ring-inset ${toneClass}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-[18px] font-semibold">{w.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{w.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Cockpit() {
  return (
    <section className="border-y border-border bg-muted/20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="h-eyebrow">Built around the cockpit</span>
            <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[38px]">
              The screen no other EMR builds
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              The Protocol Cockpit answers one question your providers ask every morning:{" "}
              <em className="not-italic font-medium text-foreground">
                Who needs action today, and what blocks them?
              </em>{" "}
              Every feature — orders, refills, labs, payments, inventory — feeds this single
              view.
            </p>
            <ul className="mt-6 space-y-2.5 text-[14px]">
              {[
                "All active patients × protocol in a single sortable table",
                "Per-row blocker computed live: labs / payment / consent / inventory / side-effects",
                "One-click refill approval — gate snapshot saved for the audit log",
                "Filters by provider, blocker type, protocol category",
              ].map((l) => (
                <li key={l} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/cockpit"
              className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-primary hover:underline"
            >
              Explore the cockpit <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 shadow-xl">
            <div className="aspect-[4/3] rounded-md bg-gradient-to-br from-emerald-50 via-background to-blue-50">
              <CockpitMock />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Differentiators() {
  const items = [
    {
      icon: FlaskConical,
      title: "Compounding pharmacy workflow",
      desc: "Structured pharmacy packets with secure fax via Sfax, lot/expiry capture on receive, and full patient-to-lot traceability for recalls.",
    },
    {
      icon: Boxes,
      title: "Inventory with lot traceability",
      desc: "Every vial in, every dose out — tied to a patient and a date. Recall any lot in under 30 seconds.",
    },
    {
      icon: ClipboardCheck,
      title: "Refill gate engine",
      desc: "Define gates per protocol — labs, follow-ups, side-effect check-ins, payments, inventory. Patients see what to fix before requesting.",
    },
    {
      icon: Users,
      title: "Cash-pay first",
      desc: "Subscriptions, packages, payment links, text-to-pay — built on Stripe. No insurance complexity.",
    },
    {
      icon: Stethoscope,
      title: "Peptide-specific protocols",
      desc: "Pre-built templates for semaglutide, tirzepatide, sermorelin, BPC-157/TB-500, NAD+, and Ipa/CJC. Configurable per clinic.",
    },
    {
      icon: Activity,
      title: "Side-effect monitoring",
      desc: "Recurring check-ins per protocol cadence. Severe responses auto-flag for staff review.",
    },
  ];
  return (
    <section id="product" className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">Why Beacon Health</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            Built for protocol-based medicine
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Existing EMRs were built for fee-for-service primary care or aesthetic injectables.
            Beacon Health is built for the way you actually practice: protocols, gates, refills, labs,
            compounding partners.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <div
                key={it.title}
                className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
              >
                <div className="grid size-9 place-items-center rounded-md bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </div>
                <h3 className="mt-3 text-[15px] font-semibold">{it.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{it.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Compliance() {
  const items = [
    "AWS BAA — all PHI on HIPAA-eligible services",
    "WorkOS Enterprise — SSO, MFA, audit logs, SAML",
    "Postgres Row-Level Security — DB-level tenant isolation",
    "Append-only audit log, 6-year retention with Object Lock",
    "Encryption at rest (KMS) and in transit (TLS 1.2+)",
    "PHI scrubbing in error monitoring and product analytics",
    "Patient rights — access, amend, restrict, export",
    "SOC 2 Type I in progress (Vanta) · Type II target Q4 2026",
  ];
  return (
    <section id="compliance" className="border-y border-border bg-muted/20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <span className="h-eyebrow">Compliance, built-in</span>
            <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
              HIPAA architected on day one
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Security is not a feature you can bolt on. Beacon Health was built with HIPAA, the
              Security Rule, and SOC 2 controls in the foundational architecture. Every PHI
              vendor has a signed BAA before going to production.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-wider text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1">
                <Shield className="size-3 text-emerald-600" /> HIPAA
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1">
                <Lock className="size-3 text-emerald-600" /> SOC 2 (in progress)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1">
                <Shield className="size-3 text-emerald-600" /> AES-256 at rest
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1">
                <Lock className="size-3 text-emerald-600" /> TLS 1.2+
              </span>
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((l) => (
              <li
                key={l}
                className="flex items-start gap-2 rounded-md border border-border bg-card px-3 py-2.5 text-[13px]"
              >
                <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      name: "Solo Practice",
      price: "$199",
      desc: "For 1 provider getting started",
      includes: ["1 provider seat", "Up to 50 patients", "Cockpit + portal", "Cash-pay billing", "Manual labs"],
    },
    {
      name: "Growth Clinic",
      price: "$499",
      desc: "For multi-provider clinics scaling protocols",
      includes: [
        "Up to 5 providers",
        "Unlimited patients",
        "Pharmacy fax workflow",
        "Lot traceability",
        "Owner dashboard",
        "Inngest jobs + reminders",
      ],
      featured: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      desc: "Multi-location chains and franchises",
      includes: ["Unlimited providers", "SSO/SAML via WorkOS", "Dedicated CSM", "SOC 2 evidence sharing", "Custom integrations"],
    },
  ];

  return (
    <section id="pricing" className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">Pricing</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            Predictable, per-clinic pricing
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            No per-patient charges. No per-message charges. Start with what you need and grow.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative rounded-xl border bg-card p-6 transition-shadow hover:shadow-md ${
                t.featured ? "border-primary ring-2 ring-primary/20" : "border-border"
              }`}
            >
              {t.featured && (
                <span className="absolute -top-2.5 right-4 rounded-full bg-primary px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-primary-foreground">
                  Most popular
                </span>
              )}
              <h3 className="text-[16px] font-semibold">{t.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-[36px] font-semibold tracking-tight">{t.price}</span>
                {t.price !== "Custom" && (
                  <span className="text-[13px] text-muted-foreground">/ clinic / month</span>
                )}
              </div>
              <p className="mt-1 text-[13px] text-muted-foreground">{t.desc}</p>
              <ul className="mt-5 space-y-1.5 text-[13.5px]">
                {t.includes.map((l) => (
                  <li key={l} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                    {l}
                  </li>
                ))}
              </ul>
              <Link
                href="/onboarding"
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2 text-[13.5px] font-medium transition-colors ${
                  t.featured
                    ? "bg-primary text-primary-foreground hover:opacity-90"
                    : "border border-border bg-background hover:bg-muted"
                }`}
              >
                Start a trial <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="py-20 lg:py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
          See it run on a real clinic.
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          The demo is wired with a realistic clinic — 25 patients, 25 active protocols, 8 refill
          requests, 5 pharmacies, and a year of historical data.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/cockpit"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[14px] font-medium text-primary-foreground shadow-sm hover:opacity-90"
          >
            Open the demo <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-2.5 text-[14px] font-medium hover:bg-muted"
          >
            See the patient portal
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-[12px] text-muted-foreground">
        <div className="flex items-center gap-2">
          <LogoMark size={20} />
          <span>Beacon Health · The peptide-clinic OS</span>
        </div>
        <div className="flex flex-wrap gap-4">
          <a href="#" className="hover:text-foreground">
            Security
          </a>
          <a href="#" className="hover:text-foreground">
            HIPAA
          </a>
          <a href="#" className="hover:text-foreground">
            Terms
          </a>
          <a href="#" className="hover:text-foreground">
            Privacy
          </a>
          <a href="#" className="hover:text-foreground">
            Contact
          </a>
        </div>
        <div>© 2026 Beacon Health, Inc.</div>
      </div>
    </footer>
  );
}
