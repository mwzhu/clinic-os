# AI-Native Clinic OS — Product Strategy & MVP Re-Sequencing

> **Status:** Companion strategy doc to `PLAN.md`. Owns the product thesis, pillar
> model, gap analysis, AI doctrine, and MVP sequence. `PLAN.md` remains the core
> EMR/technical spec and is revised separately once this doc is approved.

---

## 1. Purpose & relationship to PLAN.md

`PLAN.md` is a strong, internally-consistent 16-week implementation spec for a
**protocol-first EMR** for peptide clinics. It is not wrong — it is *narrow*. The
product thesis is being repositioned from "traditional EMR SaaS" to an
**AI-native operating system for peptide-first clinics**, and that reshapes scope
and sequencing without throwing away the EMR core.

This doc and `PLAN.md` divide responsibility:

| Concern | Owned by |
|---|---|
| Product thesis, ICP, pillar model, gap analysis | **This doc** |
| AI doctrine, communications/marketing scope | **This doc** |
| MVP phase ordering & priorities | **This doc** |
| Core EMR data model, RLS/tenancy, security architecture | `PLAN.md` |
| Protocol engine, orders/pharmacy, refill gates, audit | `PLAN.md` |

**On conflict:** this doc wins for scope and sequencing; `PLAN.md` wins for core
EMR architecture. After this doc is approved, `PLAN.md` §1/§3/§5/§6/§8 are
revised to absorb the data-model and milestone changes below (see §12).

---

## 2. Revised product thesis

**From:** "protocol-first EMR for peptide clinics."
**To:** "the AI-native operating system for peptide-first clinics."

The EMR is the system of record *underneath* the product — it is not the headline.
The headline is: **an AI front desk that never misses a lead, growth automation
that fills the calendar, and a protocol-aware clinical OS that runs the
treatment.** We do not lead with "EMR." We lead with revenue and AI; the clinical
depth is what makes us defensible once a clinic is in.

### ICP — confirmed: peptide-first, medspa-ready

- **Wedge & pilot ICP:** peptide / weight-loss / hormone / longevity clinics.
- **Moat:** protocol engine, refill gates, pharmacy packets, lot traceability —
  none of the three competitors are native to this.
- **Medspa-ready, not medspa-built:** the data model and navigation are designed
  so general-medspa features (before/after photography, Good Faith Exams,
  packages/loyalty, injectables/device charting) can slot in later **without
  rework**. They are *not* built for MVP. We do not chase general aesthetic
  medspas head-on yet.

---

## 3. Competitive landscape

Three companies define the target shape of the product. The corrected read:

### PatientNow
A **mature aesthetics EMR/PM incumbent** — EMR, scheduling, payments, marketing,
patient engagement, before/after photography (RxPhoto), integrations. It is
*legacy and clunky*, but it is **not "EMR-weak"** (the framing in `PLAN.md:5`
overstates this and should be softened). In Oct 2025 it acquired **Recura**, an
AI growth engine that acts as a 24/7 AI receptionist + sales coordinator —
instant voice/text response to every call/message/form, voice cloning,
multilingual, books/reschedules/cancels. AI is a recent *acquisition*, not native
architecture.

### Podium for Aesthetics
Podium's DNA is **communications, reviews, and lead conversion**. It repositioned
as an "AI Operating System" built around **Avery**, an AI Employee that responds
to every lead in under a minute across phone/text/social, books autonomously
(considering rooms/devices/equipment), and is coachable to clinic playbooks. The
EMR is the newer, shallower layer bolted under the comms engine.

### Decoda Health
Closest to our ambition: a true **AI-native operating system for medical spas**
(YC, 150+ clinics, $100M+ processed). It frames AI as *the operating layer* — AI
front desk for inbound/outbound calls + scheduling + intake, and an AI scribe
that turns consults into SOAP notes **and triggers downstream actions** (inventory
deduction, follow-up scheduling, task creation). Its 4-column map (AI / Revenue /
Clinical / Operations) is the cleanest articulation of the model.

### The wedge

> None of the three is **AI-native AND protocol/refill/pharmacy-gate native.**
> PatientNow has the EMR depth but bolted on AI. Podium has the comms/AI but a
> thin EMR. Decoda is AI-native but a generic medspa OS, not peptide-protocol
> native. We win by being AI-native *and* owning the peptide treatment lifecycle.

---

## 4. The four pillars

The product reorganizes into four pillars (mirroring how Decoda and Podium
present themselves), with **Revenue** called out as a distinct workstream rather
than folded into Marketing:

| Pillar | What it is |
|---|---|
| **AI** | The operating layer: AI front desk, AI scribe, inbox copilot, lead nurture. Agent config, playbooks, transcripts, suggested actions, approval queues. |
| **Communications** | Omnichannel inbox, telephony/VoIP, two-way SMS, email, web chat, social DM, third-party lead ingestion, web forms. |
| **EMR** | The clinical/operational spine: protocols, charting, orders/pharmacy, inventory, labs, scheduling, consents, patient profile, tasks. *(Largely PLAN.md.)* |
| **Marketing & Revenue** | **Marketing:** lead/CRM pipeline, campaigns, drips, reviews, reputation, surveys, loyalty. **Revenue:** checkout/POS, packages, memberships, credits, gift cards, failed-card recovery. |

**Navigation.** Today's sidebar (`components/shell/sidebar.tsx:29`) is grouped
"Workflow / Business / Settings" around peptide operations. It re-groups into
pillar-based sections. *Open decision (§11):* whether Revenue is its own 5th nav
group or a section within EMR.

---

## 5. Gap analysis

Percentages describe **prototyped product surface**, not shipped product. The repo
is currently a mock-data Next.js UI prototype — `package.json` has no DB, API,
auth, or job dependencies, and `lib/types.ts` states the model is trimmed for
prototype UI. **The entire backend is unbuilt.**

### Communications — ~10%
| Capability | Status |
|---|---|
| Portal secure messaging | ✅ Have (prototype) |
| PHI-minimized SMS/email notifications | ✅ Designed (PLAN.md) |
| Unified omnichannel inbox (SMS, calls, email, social, web chat) | ❌ Missing |
| Two-way SMS as a real conversation channel | ❌ Missing |
| VoIP / cloud telephony (numbers, routing, recording, voicemail) | ❌ Missing |
| Website chat widget | ❌ Missing |
| Social DM (Instagram/Facebook) | ❌ Missing |
| Third-party lead ingestion (Google, Yelp, lead forms) | ❌ Missing |
| Web forms / pop-ups / landing pages | ❌ Missing |

### Marketing & Revenue — ~5%
| Capability | Status |
|---|---|
| `program` / subscription / invoice billing | ✅ Designed (PLAN.md, thin) |
| Lead / CRM pipeline (pre-patient lead objects + stages) | ❌ Missing — *architectural gap* |
| Bulk messaging / broadcast campaigns | ❌ Missing |
| Drip / automation sequences | ❌ Missing |
| Reviews & reputation management | ❌ Missing |
| Surveys / NPS | ❌ Missing |
| Loyalty / rewards / referrals | ❌ Missing |
| Packages, credit balances, gift cards | ❌ Missing |
| In-person POS / checkout | ❌ Missing |

### EMR — ~80% of surfaces prototyped, ~0% backend
| Capability | Status |
|---|---|
| Cockpit, charting, protocol engine, consents | ✅ Prototyped |
| Orders, pharmacy packets, inventory, lot traceability | ✅ Prototyped (deeper than competitors) |
| Refill gates, labs, portal | ✅ Prototyped |
| **Real backend** (DB, RLS, auth, audit, jobs) | ❌ Missing entirely |
| Task management (team to-dos) | ❌ Missing — *cheap, high value* |
| Internal staff chat ("whisper messaging") | ❌ Missing |
| Booking *engine* (resource/room/device-aware, deposits, pre-screen) | ⚠️ Calendar UI only |
| Before/after photography | ❌ Deferred (medspa-ready hook) |
| Real ePrescribe | ❌ Deferred (fax packets sufficient for peptides) |
| Good Faith Exam workflow | ❌ Missing — *named lightweight workflow needed* |

### AI — ~0%
| Capability | Status |
|---|---|
| AI front desk / receptionist (voice + text) | ❌ Missing — *flagship* |
| AI scribe (ambient charting) | ❌ Missing |
| AI inbox copilot (draft staff replies) | ❌ Missing |
| AI lead nurture | ❌ Missing |
| AI agent config / playbooks / approval queues / transcripts | ❌ Missing |

---

## 6. AI doctrine

This is a **hard design rule**, not a guideline. It is also the HIPAA /
medico-legal-safe line. Every "should this be AI?" question is settled by it.

> **AI belongs at the input/drafting boundary and the triage boundary.**
> It does not belong at the clinical-decision or money-movement boundary.

**AI MAY:** draft, classify, summarize, transcribe, route, prioritize, recommend
the next staff action, and prepare structured objects (a SOAP draft, a draft
order, a suggested reply, a lead score).

**AI MAY NOT — without a human signature or a deterministic rule boundary:**
- approve, deny, or fulfill a refill;
- change dosing or titration;
- sign orders or finalize/lock clinical notes;
- collect, void, or refund money;
- make any irreversible patient-record change.

**AI is a first-class, audited actor.** `audit_event` gains
`actor_kind: human | ai_agent`. Every agent action is recorded as an `ai_action`
row (agent, inputs, tool called, output, the human who approved it if any). An AI
agent has a role and permissions just like a staff user, and is RLS-scoped to its
clinic.

**Do not** bolt AI onto every screen. No autonomous clinical decisioning, no AI
dose changes, no AI-signed notes, no generic "summarize this" buttons, no
"AI insights" dressing on plain analytics.

---

## 7. Data model additions

These feed into `PLAN.md §3` and must land in the schema **before Phase 1
coding** so the foundation is AI/comms/marketing-native from day one rather than
retrofitted.

### New tables — Communications & CRM
- `lead` — pre-patient object: source, status/stage, owner, treatment interest,
  last touch, campaign attribution, consult booked/completed, converted.
- `conversation` — a thread tied to a lead or patient, spanning channels.
- `conversation_message` — individual message; channel, direction, sender kind
  (`patient` | `staff` | `ai_agent`), body, attachments, PHI flag.
- `channel_account` — a connected channel per clinic (phone number, email
  address, Instagram account, web-chat widget, lead-form source).
- `communication_consent` — per-patient/lead opt-in state per channel, with
  timestamp, source, and revocation.
- `call` — call record: direction, from/to, duration, disposition, linked
  conversation, handled-by (human or AI agent).
- `call_recording` / `call_transcript` — recording S3 key + transcript; gated by
  state-specific consent rules.

### New tables — AI
- `ai_agent` — a configured agent: kind (`front_desk` | `scribe` | `inbox_copilot`
  | `lead_nurture`), playbook, voice/persona config, permissions, RLS clinic.
- `ai_action` — append-only log of every agent action (see §6).

### New tables — Operations & Marketing
- `task` — team to-do / follow-up: assignee, due, linked entity, status, source
  (human or AI-created).
- `campaign` — a bulk or segmented outreach campaign.
- `automation` — a triggered multi-step sequence (speed-to-lead, no-show recovery,
  recall, review request, winback, failed-payment recovery).
- `review_request` — outbound review solicitation + outcome tracking.
- `service_catalog` — services/treatments offered (powers booking, charges,
  scribe output, packages).

### Revenue extensions (extend existing PLAN.md billing tables)
The current `program` / `patient_subscription` / `invoice` / `payment_method`
model is too thin. Add: `package` (bundled visit/credit offerings),
`credit_balance` (package/credit redemption + rollover), `gift_card`, and a POS
checkout flow.

### Audit
- `audit_event` gains `actor_kind: human | ai_agent`.

---

## 8. Communications policy rewrite

`PLAN.md`'s "no PHI in SMS" rule is correct for *automated notifications* but
breaks for a real two-way inbox — patients will text PHI into the clinic number
regardless. Replace it with:

> **System-generated outbound notifications stay PHI-minimized** ("you have a
> message in your portal"). **Patient- and staff-originated two-way
> communications MAY contain PHI**, but only inside **BAA-covered channels**, and
> only with: explicit consent / opt-in, defined retention, full audit logging,
> RBAC on access, and compliance with **state-specific call-recording laws**
> (one-party vs. two-party consent). Call recordings and transcripts are PHI and
> are stored, encrypted, and access-controlled accordingly.

The distinction is **what automated message we generate** (minimized), not **what
the channel is allowed to hold** (PHI-capable, because the BAA covers it).

---

## 9. Build-vs-buy & deferred scope

**Telephony — buy, do not build.** Pick a Telnyx / Twilio / SignalWire-class
infrastructure provider, *or* a turnkey voice-agent platform if we want more of
the AI front desk handled off-the-shelf. This is an **open decision (§11)** — it
affects the data model, call recording, transcription, routing, and how much of
the AI front desk we build vs. configure.

**Good Faith Exams — build a named lightweight workflow.** Not a large build, but
it should exist as an explicit compliance gate: exam status, eligible services,
provider/partner attestation, expiration/renewal, and a treatment blocker until
satisfied. It maps loosely to the existing eligibility/consult flow but should be
first-class.

**Deferred (medspa-ready hooks only, not built for MVP):** before/after
photography, real ePrescribe, injectables/device charting, loyalty/referrals.
The data model leaves room for them; we do not build them until the ICP demands
it.

---

## 10. Revised MVP sequence

**Phase 1 is unchanged in spirit and still runs first.** Auth, multi-tenancy,
RLS, audit, DB, API layer, background jobs, file storage — non-negotiable, and
nothing in this repositioning lets us skip it. The repo today has *none* of it.

The change to Phase 1: its **data model expands** to include the §7 tables, so
the foundation is comms/AI/marketing-native from day one.

After Phase 1, the feature sequence is:

1. **Product shell / pillar nav reorg** — restructure the app shell and
   navigation into the four pillars (§4).
2. **Unified inbox + lead CRM** — the omnichannel inbox, `lead` pipeline,
   SMS/email/web-form ingestion, staff handoff, booking actions. *This is the
   prerequisite substrate for the AI pillar — build it before voice AI.*
3. **AI front desk** — the flagship. Built only *after* scheduling + inbox + lead
   actions exist for it to operate on. Answers calls/texts, qualifies leads,
   answers FAQs from clinic playbooks, books/reschedules, sends intake/payment
   links, summarizes calls, escalates with context.
4. **Draft-only AI scribe** — audio → structured SOAP **draft**; provider edits
   and signs. Cheap and independent; writes into the existing chart-note model.
5. **Marketing automations** — speed-to-lead, no-show recovery, recall, review
   requests, reactivation/winback, failed-payment recovery; campaigns + segments.
6. **Action-triggering scribe** — the scribe also deducts inventory, creates
   tasks, schedules follow-ups, drafts charges. Built last, because it needs
   `service_catalog`, charges, inventory, and `task` to be real first.

**Estimate.** `PLAN.md §8`'s 16-week / 3-engineer plan covered the EMR core only.
The expanded scope (comms, telephony, CRM, marketing, AI) needs re-estimation;
the 16-week figure no longer holds and should be revised in the `PLAN.md` update.

---

## 11. Open decisions

1. **Telephony / voice-agent vendor** — infrastructure provider (Telnyx/Twilio/
   SignalWire) vs. turnkey voice-agent platform. Gates the AI front desk; affects
   the `call` / `call_recording` data model.
2. **Nav structure** — Revenue as its own 5th nav pillar, or a section inside EMR?
3. **Photography timing** — when, if ever, before/after photography moves from
   "deferred hook" to "built" — driven by whether pilots pull for it.
4. **Medspa-ready depth** — how aggressively to invest in design hooks for
   features we are not building (cost now vs. rework risk later).
5. **Pilot success metrics** — `PLAN.md §11`'s metrics are EMR-centric; add
   comms/AI metrics (lead response time, % leads handled by AI, missed-call
   recovery rate).

---

## 12. Next step

Once this doc is approved, revise `PLAN.md`:

- **§1 (Stack)** — add telephony/voice-AI vendor, AI/LLM provider, and their BAA
  status to the vendor table.
- **§3 (Data model)** — add the §7 tables; add `actor_kind` to `audit_event`.
- **§5 (Routes)** — add inbox, leads, campaigns, AI agent config, and Revenue
  routes.
- **§6 (tRPC routers)** — add `communications`, `leads`, `ai`, `marketing`, and
  expanded `billing`/`revenue` routers.
- **§8 (Milestones)** — re-sequence per §10 and re-estimate the timeline.
- **§2 / line 5** — soften the "PatientNow … EMR-weak" framing to the corrected
  wedge in §3 of this doc.
- **§2 SMS policy** — replace with the §8 rewrite above.
