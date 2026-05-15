import Link from "next/link";
import {
  ArrowRight,
  Check,
  Shield,
  Sparkles,
  ClipboardCheck,
  Boxes,
  FlaskConical,
  Stethoscope,
  Lock,
  PlayCircle,
  Headset,
  NotebookPen,
  Inbox,
  Megaphone,
  Phone,
  Workflow,
  CalendarCheck,
  Wrench,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";

export default function MarketingHome() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <Hero />
      <SocialProof />
      <FourPillars />
      <AiSpotlight />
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
          {[
            ["Platform", "#pillars"],
            ["AI", "#ai"],
            ["Compliance", "#compliance"],
            ["Pricing", "#pricing"],
          ].map(([l, href]) => (
            <a
              key={l}
              href={href}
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-[11.5px] font-medium text-primary">
            <Sparkles className="size-3" />
            The AI-native clinic operating system
          </span>
          <h1 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-tight sm:text-[56px] lg:text-[64px]">
            Run your clinic with an
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              AI workforce.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">
            Beacon Health answers every call, drafts every chart note, and keeps your
            calendar full — on top of a protocol-first EMR built for peptide and
            weight-loss medicine. The AI does the busywork; your team makes every
            clinical call.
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
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
            <span>AI front desk · 24/7</span>
            <span>·</span>
            <span>HIPAA-architected from day one</span>
            <span>·</span>
            <span>9 of 9 vendor BAAs signed</span>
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
                app.beacon.health/ai/front-desk
              </div>
            </div>
            <div className="aspect-[16/9] bg-gradient-to-br from-emerald-50/40 via-background to-blue-50/40">
              <FrontDeskMock />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FrontDeskMock() {
  const lines: { who: "ai" | "caller"; text: string; tool?: string }[] = [
    { who: "ai", text: "Thanks for calling Vital Health & Wellness — how can I help?" },
    { who: "caller", text: "Hi, I'd like to start the tirzepatide weight-loss program." },
    {
      who: "ai",
      text: "Wonderful — the first step is a quick consult. I have Thursday 2:30 PM open.",
      tool: "check_availability",
    },
    { who: "caller", text: "Thursday works great." },
  ];
  return (
    <div className="h-full p-6">
      <div className="mb-3 flex items-center gap-2">
        <div className="grid size-8 place-items-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200">
          <Phone className="size-4" />
        </div>
        <div>
          <div className="text-[13px] font-semibold">Rachel Foster</div>
          <div className="num text-[10.5px] text-muted-foreground">Inbound · 0:41</div>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-600">
          <span className="size-1.5 animate-pulse rounded-full bg-rose-500" /> Live
        </span>
      </div>
      <div className="space-y-1.5">
        {lines.map((l, i) => (
          <div key={i}>
            {l.tool && (
              <div className="my-1 flex justify-center">
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/5 px-2 py-0.5 text-[9.5px] font-medium text-primary">
                  <Wrench className="size-2.5" /> {l.tool}
                </span>
              </div>
            )}
            <div className={l.who === "ai" ? "flex justify-start" : "flex justify-end"}>
              <div
                className={`max-w-[78%] rounded-2xl px-3 py-1.5 text-[11.5px] leading-snug ${
                  l.who === "ai"
                    ? "rounded-tl-sm bg-muted text-foreground"
                    : "rounded-tr-sm bg-primary text-primary-foreground"
                }`}
              >
                {l.text}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[11px] font-medium text-emerald-800">
        <Check className="size-3.5" />
        Resolved by AI · Consult booked Thu 2:30 PM · intake form texted
      </div>
    </div>
  );
}

function SocialProof() {
  return (
    <section className="border-y border-border bg-muted/20 py-7">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center text-[11.5px] uppercase tracking-[0.12em] text-muted-foreground">
          Built with input from 18 peptide &amp; weight-loss clinics across 9 states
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

function FourPillars() {
  const pillars = [
    {
      icon: Headset,
      title: "AI",
      desc: "An AI front desk that answers calls, texts, and chat 24/7. An AI scribe that drafts every note. An approvals queue that keeps a human on every decision.",
      tone: "emerald",
      points: ["AI front desk", "AI scribe", "Approvals queue"],
    },
    {
      icon: Inbox,
      title: "Communications",
      desc: "One unified inbox for SMS, voice, email, web chat, and social. Every lead and patient conversation in a single thread, with consent tracked per channel.",
      tone: "blue",
      points: ["Unified inbox", "Cloud telephony", "Web & social"],
    },
    {
      icon: ClipboardCheck,
      title: "EMR",
      desc: "The protocol cockpit, charting, orders, compounding-pharmacy packets, lot-level inventory, labs, refill gates, and Good Faith Exams.",
      tone: "violet",
      points: ["Protocol cockpit", "Pharmacy & inventory", "Refill gates"],
    },
    {
      icon: Megaphone,
      title: "Marketing & Revenue",
      desc: "A lead pipeline, broadcast campaigns, multi-step automations, reviews, plus memberships, packages, and point-of-sale checkout.",
      tone: "amber",
      points: ["Lead CRM", "Automations", "POS & packages"],
    },
  ];

  return (
    <section id="pillars" className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">One platform, four pillars</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            Everything your clinic runs on, <br />
            <span className="text-muted-foreground">in one system.</span>
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            const toneClass = {
              emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
              blue: "bg-blue-50 text-blue-700 ring-blue-200",
              violet: "bg-violet-50 text-violet-700 ring-violet-200",
              amber: "bg-amber-50 text-amber-800 ring-amber-200",
            }[p.tone];
            return (
              <div
                key={p.title}
                className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <div className={`grid size-11 place-items-center rounded-xl ring-1 ring-inset ${toneClass}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-[18px] font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{p.desc}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.points.map((pt) => (
                    <span
                      key={pt}
                      className="rounded-md bg-muted px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground"
                    >
                      {pt}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function AiSpotlight() {
  return (
    <section id="ai" className="border-y border-border bg-muted/20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">The AI workforce</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            AI that does the work — <br />
            <span className="text-muted-foreground">not just the talking.</span>
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[
            {
              icon: Headset,
              title: "AI Front Desk",
              desc: "Answers every call, text, and web chat in seconds — 24/7. Books and reschedules appointments, answers FAQs from your playbook, captures after-hours leads, and warm-transfers clinical questions to staff.",
            },
            {
              icon: NotebookPen,
              title: "AI Scribe",
              desc: "Listens to the visit with consent and drafts a structured SOAP note in about 30 seconds. Your provider reviews, edits, and signs — the note is never locked without a human.",
            },
            {
              icon: Workflow,
              title: "Lead Nurture & Copilot",
              desc: "Follows up with every new lead within a minute, drafts replies in the inbox, and surfaces the next best action — so nothing slips between calls.",
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-[17px] font-semibold">{c.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                  {c.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Doctrine */}
        <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 px-5 py-4">
          <Shield className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="text-[13.5px] leading-relaxed text-foreground/90">
            <span className="font-semibold">AI you can trust by design.</span> Agents draft,
            summarize, and prepare — they never approve refills, change dosing, sign orders, or
            move money on their own. Every consequential action waits for a human in the
            approvals queue.
          </p>
        </div>
      </div>
    </section>
  );
}

function Cockpit() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="h-eyebrow">The clinical core</span>
            <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[38px]">
              The screen no other EMR builds
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Under the AI layer is a real EMR. The Protocol Cockpit answers the question your
              providers ask every morning:{" "}
              <em className="not-italic font-medium text-foreground">
                Who needs action today, and what blocks them?
              </em>{" "}
              Orders, refills, labs, payments, and inventory all feed this single view.
            </p>
            <ul className="mt-6 space-y-2.5 text-[14px]">
              {[
                "All active patients × protocol in a single sortable table",
                "Per-row blocker computed live: labs / payment / consent / inventory / side-effects",
                "One-click refill approval — gate snapshot saved for the audit log",
                "AI scribe drafts the note; the cockpit shows what's still blocking",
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

function CockpitMock() {
  return (
    <div className="h-full p-6">
      <div className="mb-4">
        <div className="h-eyebrow mb-1">Protocol cockpit</div>
        <div className="text-[16px] font-semibold">Who needs action today?</div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[
          { label: "Labs overdue", count: 4 },
          { label: "Follow-up due", count: 1 },
          { label: "Payment due", count: 1 },
          { label: "Side-effect", count: 1 },
          { label: "Inventory low", count: 1 },
        ].map((s) => (
          <div key={s.label} className="rounded-md border border-border bg-card px-3 py-2.5">
            <div className="text-[9.5px] uppercase tracking-wider text-muted-foreground">
              {s.label}
            </div>
            <div className="num text-[18px] font-semibold">{s.count}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-md border border-border bg-card">
        {["Jessica Morgan · Semaglutide WM", "Sarah Kim · Semaglutide WM", "William Lee · Ipa/CJC", "James Wilson · Semaglutide WM"].map(
          (row, i) => (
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
          )
        )}
      </div>
    </div>
  );
}

function Differentiators() {
  const items = [
    {
      icon: Headset,
      title: "AI front desk, 24/7",
      desc: "Voice and text agent that books, reschedules, answers FAQs, and captures after-hours leads — with sub-3-second pickup.",
    },
    {
      icon: NotebookPen,
      title: "Ambient AI scribe",
      desc: "Visits become structured SOAP drafts in seconds. The provider always reviews and signs — nothing locks without a human.",
    },
    {
      icon: FlaskConical,
      title: "Compounding pharmacy workflow",
      desc: "Structured pharmacy packets with secure fax via Sfax, lot/expiry capture on receive, and full patient-to-lot traceability.",
    },
    {
      icon: ClipboardCheck,
      title: "Refill gate engine",
      desc: "Define gates per protocol — labs, follow-ups, check-ins, payments, inventory. Patients see what to fix before requesting.",
    },
    {
      icon: Boxes,
      title: "Inventory with lot traceability",
      desc: "Every vial in, every dose out — tied to a patient and a date. Recall any lot in under 30 seconds.",
    },
    {
      icon: Stethoscope,
      title: "Peptide-specific protocols",
      desc: "Pre-built templates for semaglutide, tirzepatide, sermorelin, BPC-157/TB-500, NAD+, and Ipa/CJC — configurable per clinic.",
    },
  ];
  return (
    <section id="product" className="border-y border-border bg-muted/20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">Why Beacon Health</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            AI-native, and protocol-deep
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Generic EMRs bolt AI onto fee-for-service primary care. Communications platforms bolt
            a thin EMR onto a phone system. Beacon Health is built AI-first <em className="not-italic font-medium text-foreground">and</em>{" "}
            protocol-first — for the way peptide and weight-loss clinics actually practice.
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
    "AI doctrine — agents draft; people approve every refill, order & payment",
    "Postgres Row-Level Security — DB-level tenant isolation",
    "Append-only audit log of every human and AI action",
    "Encryption at rest (KMS) and in transit (TLS 1.2+)",
    "Call recording & transcripts stored in your own encrypted S3",
    "PHI scrubbing in error monitoring and product analytics",
    "SOC 2 Type I in progress (Vanta) · Type II target Q4 2026",
  ];
  return (
    <section id="compliance" className="py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <span className="h-eyebrow">Compliance, built-in</span>
            <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
              HIPAA architected on day one
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Security is not a feature you bolt on — and neither is responsible AI. Beacon Health
              was built with HIPAA, the Security Rule, and a strict AI doctrine in the foundational
              architecture. Every PHI vendor has a signed BAA before production.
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
      price: "$299",
      desc: "For 1 provider getting started",
      includes: [
        "1 provider seat",
        "Protocol cockpit + patient portal",
        "Unified inbox + AI scribe",
        "Cash-pay billing",
      ],
    },
    {
      name: "Growth Clinic",
      price: "$699",
      desc: "For multi-provider clinics scaling protocols",
      includes: [
        "Up to 5 providers",
        "AI Front Desk — voice, text & chat",
        "Marketing automations + lead CRM",
        "Pharmacy fax + lot traceability",
        "Reviews, packages & POS",
        "Owner dashboard",
      ],
      featured: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      desc: "Multi-location chains and franchises",
      includes: [
        "Unlimited providers",
        "SSO/SAML via WorkOS",
        "Custom AI playbooks & voice",
        "Dedicated CSM",
        "SOC 2 evidence sharing",
      ],
    },
  ];

  return (
    <section id="pricing" className="border-y border-border bg-muted/20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="h-eyebrow">Pricing</span>
          <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            Predictable, per-clinic pricing
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            No per-patient charges. No per-message charges. The AI workforce is included — start
            with what you need and grow.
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
          The demo is wired with a realistic clinic — an AI front desk handling live calls, a
          unified inbox, a lead pipeline, and a year of protocol, pharmacy, and billing data.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/cockpit"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[14px] font-medium text-primary-foreground shadow-sm hover:opacity-90"
          >
            Open the demo <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/ai/front-desk"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-2.5 text-[14px] font-medium hover:bg-muted"
          >
            <CalendarCheck className="size-4" /> Watch the AI front desk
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
          <span>Beacon Health · The AI-native clinic OS</span>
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
