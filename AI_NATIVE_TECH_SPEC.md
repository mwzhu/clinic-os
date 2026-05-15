# AI-Native Clinic OS — Technical Implementation Spec

> **Status:** Technical build spec for the new pillars defined in
> `AI_NATIVE_OS_PLAN.md`. Specifies *how* to build the AI receptionist, AI
> scribe, communications, marketing/revenue, and EMR changes.

---

## 1. Scope & relationship to other docs

| Doc | Owns |
|---|---|
| `PLAN.md` | Core EMR data model, RLS/tenancy, security, protocol engine, orders/pharmacy, refill gates, audit, AWS infra. |
| `AI_NATIVE_OS_PLAN.md` | Product thesis, four-pillar model, gap analysis, AI doctrine, MVP sequence. |
| **This doc** | Technical implementation of the new pillars (AI, Communications, Marketing & Revenue) and the EMR changes. |

**This doc assumes `PLAN.md`'s foundation is built first** — Postgres 16 with
Row-Level Security keyed on `clinic_id`, WorkOS auth, the `clinicScopedProcedure`
tRPC middleware, the append-only `audit_event` table, Inngest jobs, and the AWS
environment. Everything below layers onto that foundation and obeys its rules:
every PHI table has `clinic_id` + an RLS policy, every clinic-scoped procedure
runs in one transaction with `SET LOCAL app.current_clinic_id`, and clinical
records are immutable (status transitions / addenda, not edits).

**Confirmed architecture decisions:**
- **Voice stack:** we own the telephony (Twilio) and orchestrate the voice loop
  ourselves; call recordings and transcripts are stored in our S3.
- **Repo:** restructure into the Turborepo monorepo from `PLAN.md §1`.

**Conflict resolution:** `AI_NATIVE_OS_PLAN.md` wins on scope/sequencing; this
doc wins on technical approach for the new pillars; `PLAN.md` wins on core EMR
architecture.

---

## 2. Repo restructure → Turborepo monorepo

The repo today is a flat Next.js 16 app (`app/`, `components/`, `lib/`,
mock data). It migrates to:

```
tracker/
├── apps/
│   ├── web/            Next.js 16 — staff app, patient portal, webhooks, inbox UI,
│   │                   Inngest functions (worker runs alongside Next per PLAN.md)
│   └── voice/          NEW — persistent Node WebSocket service for the voice loop.
│                       Long-lived connections → ECS Fargate service, NOT serverless.
├── packages/
│   ├── db/             Drizzle schema, migrations, RLS SQL, seed scripts
│   ├── api/            tRPC routers, services, middleware (clinicScoped, requireRole,
│   │                   audit, reauth)
│   ├── ai/             NEW — agent runtime, prompts, tool definitions, eval fixtures
│   ├── integrations/   NEW — vendor clients (twilio, stripe, sfax, ses, bedrock,
│   │                   azure-openai/vertex, deepgram, meta)
│   ├── ui/             shadcn components + design tokens (from current components/ui)
│   └── config/         shared eslint / tsconfig / tailwind
├── infra/terraform/    VPC, ECS (web + voice services), RDS, S3, KMS, CloudFront
└── turbo.json, package.json (workspaces), pnpm-workspace.yaml
```

### Migration steps (Phase 1, one PR, no behavior change)
1. Add `pnpm-workspace.yaml`, root `turbo.json`, convert root `package.json` to a
   workspace root.
2. Move `app/` → `apps/web/app/`, `components/shell|brand|clinical|charts` →
   `apps/web/components/`, `app/globals.css` etc. with it.
3. Move `components/ui/` → `packages/ui/src/`; publish as `@tracker/ui`; update
   imports (`@/components/ui/*` → `@tracker/ui/*`).
4. Move `lib/utils.ts`, `lib/format.ts` → `packages/ui` (format) / `packages/config`.
5. Keep `lib/types.ts` + `lib/mock-data.ts` in `apps/web` temporarily as the
   prototype data source; they are superseded table-by-table by `packages/db` +
   tRPC as real backend lands. Delete once a domain is fully wired.
6. Scaffold empty `packages/db`, `packages/api`, `packages/ai`,
   `packages/integrations`, and `apps/voice`.
7. CI: `turbo run typecheck lint test build`; per-app Docker images for `web`
   and `voice`.

**Module boundary rules** (lint-enforced): `apps/*` may import `packages/*`;
`packages/api` may not import the raw Drizzle `db` inside routers (PLAN.md §2);
`packages/ai` tools call `packages/api` procedures, never the DB directly.

---

## 3. Data model implementation

Drizzle schemas in `packages/db/schema/`, one file per domain. Every table below
gets `id` (uuid), `clinic_id` (FK, non-null), `created_at`, `updated_at`, and an
RLS policy `clinic_id = current_setting('app.current_clinic_id')::uuid`.
Migrations via `drizzle-kit`; RLS policies in `packages/db/rls/*.sql` applied
after each migration.

### 3.1 Communications & CRM (`schema/comms.ts`, `schema/crm.ts`)

- **`lead`** — `source` (`web_form` | `google` | `instagram` | `referral` |
  `call` | `walk_in` | `third_party`), `source_detail`, `stage`
  (`new` | `contacted` | `consult_booked` | `consult_completed` | `won` | `lost`),
  `owner_user_id`, `treatment_interest` (jsonb), `first_name`, `last_name`,
  `email`, `phone`, `last_touch_at`, `campaign_id` (attribution),
  `converted_patient_id` (nullable FK — set on win), `lost_reason`.
- **`channel_account`** — a connected channel for a clinic: `kind`
  (`sms` | `voice` | `email` | `web_chat` | `instagram` | `facebook` |
  `lead_form`), `external_id` (phone number / email address / Meta page id /
  widget id), `display_name`, `config` (jsonb), `status`.
- **`conversation`** — channel-agnostic thread: `subject`, `primary_channel`,
  `lead_id` (nullable), `patient_id` (nullable) — exactly one of the two set once
  identity is resolved, `assigned_user_id`, `status` (`open` | `snoozed` |
  `closed`), `last_message_at`, `unread`.
- **`conversation_message`** — `conversation_id`, `channel_account_id`,
  `direction` (`inbound` | `outbound`), `sender_kind`
  (`patient` | `lead` | `staff` | `ai_agent`), `sender_user_id` /
  `sender_agent_id` (nullable), `body`, `attachments` (jsonb — S3 keys),
  `external_message_id`, `delivery_status`, `contains_phi` (bool), `sent_at`.
- **`communication_consent`** — `subject_kind` (`lead` | `patient`),
  `subject_id`, `channel` (`sms` | `voice` | `email`), `state`
  (`opted_in` | `opted_out` | `unknown`), `captured_via`, `captured_at`,
  `revoked_at`.
- **`call`** — `conversation_id`, `channel_account_id`, `direction`,
  `from_number`, `to_number`, `twilio_call_sid`, `started_at`, `ended_at`,
  `duration_seconds`, `disposition` (`completed` | `missed` | `voicemail` |
  `transferred` | `failed`), `handled_by` (`ai_agent` | `staff`),
  `handled_by_id`, `outcome` (jsonb — booked appt id, captured lead id, etc.).
- **`call_recording`** — `call_id`, `s3_key`, `duration_seconds`,
  `consent_state` (`two_party_ok` | `one_party_ok` | `not_recorded`),
  `retention_until`.
- **`call_transcript`** — `call_id`, `segments` (jsonb — `[{speaker, text, ts}]`),
  `s3_key` (full text), `summary`.

### 3.2 AI (`schema/ai.ts`)

- **`ai_agent`** — `kind` (`front_desk` | `scribe` | `inbox_copilot` |
  `lead_nurture`), `name`, `playbook` (jsonb — FAQ, tone, escalation rules,
  hours), `voice_config` (jsonb — voice id, language), `model` (default
  `claude` via Bedrock), `tool_allowlist` (jsonb — tool ids), `enabled`.
- **`ai_action`** — append-only (UPDATE/DELETE rejected by trigger, like
  `audit_event`): `agent_id`, `conversation_id` / `call_id` / `chart_note_id`
  (nullable links), `tool` (string), `input` (jsonb), `output` (jsonb),
  `status` (`executed` | `queued_for_approval` | `rejected` | `failed`),
  `approval_queue_id` (nullable), `approved_by_user_id` (nullable),
  `latency_ms`, `created_at`.
- **`approval_queue`** — `clinic_id`, `kind` (`scribe_note` |
  `scribe_side_effect` | `inventory_deduction` | `task_proposal` |
  `outbound_message` | `charge_proposal`), `payload` (jsonb), `proposed_by`
  (`ai_agent` id), `status` (`pending` | `approved` | `rejected` | `expired`),
  `decided_by_user_id`, `decided_at`, `linked_entity_id`.

### 3.3 Marketing, Revenue, Operations

- **`campaign`** — `name`, `channel`, `audience_segment_id`, `template` (jsonb),
  `status`, `scheduled_at`, `stats` (jsonb — sent/delivered/replied).
- **`automation`** — `name`, `trigger` (jsonb — event type + filter),
  `conditions` (jsonb), `steps` (jsonb — ordered `wait`/`send`/`branch`/
  `create_task` nodes), `enabled`, `is_system` (built-in vs custom).
- **`automation_run`** — `automation_id`, `subject_kind`, `subject_id`,
  `current_step`, `state` (`active` | `completed` | `cancelled`),
  `next_step_at`, `history` (jsonb).
- **`review_request`** — `patient_id`, `channel`, `sent_at`, `platform`
  (`google` | `facebook`), `outcome` (`clicked` | `reviewed` | `none`),
  `rating` (nullable).
- **`audience_segment`** — `name`, `definition` (jsonb — query AST over
  patients/leads).
- **`service_catalog`** — `name`, `category`, `default_duration_minutes`,
  `default_price_cents`, `requires_room`, `requires_gfe`,
  `linked_protocol_template_id` (nullable), `retired_at`.
- **`package`** — `name`, `service_catalog_id`, `credit_count`,
  `price_cents`, `expiry_days`, `stripe_price_id`, `retired_at`.
- **`patient_package`** + **`credit_balance`** — purchased package instance:
  `patient_id`, `package_id`, `credits_remaining`, `expires_at`. Credits are
  decremented by append-only `credit_movement` rows (offsetting, never edited —
  same pattern as `inventory_movement`).
- **`gift_card`** — `code` (hashed), `initial_cents`, `balance_cents`,
  `purchaser_patient_id`, `status`.
- **`task`** — `title`, `description`, `assignee_user_id`, `due_at`, `status`
  (`open` | `in_progress` | `done`), `priority`, `linked_entity_type` /
  `linked_entity_id` (nullable — patient, lead, order, conversation),
  `source` (`human` | `ai_agent`), `source_agent_id` (nullable).
- **`gfe_exam`** — `patient_id`, `status` (`not_started` | `scheduled` |
  `completed` | `expired`), `provider_user_id`, `completed_at`, `expires_at`,
  `eligible_service_ids` (jsonb), `attestation` (jsonb).

### 3.4 Audit change

`audit_event` gains **`actor_kind` (`human` | `ai_agent`)** and
`actor_agent_id` (nullable). Existing `actor_user_id` becomes nullable (set for
human actors). Every AI tool execution writes both an `ai_action` row and an
`audit_event` row.

---

## 4. AI agent runtime (`packages/ai`)

One runtime; many configured agents (`ai_agent` rows). The runtime is a
provider-agnostic tool-calling loop.

```
packages/ai/
├── runtime/        agent loop, message history, tool dispatch
├── tools/          typed tool definitions (wrappers over packages/api procedures)
├── prompts/        system prompts per agent kind + playbook templating
├── providers/      bedrock (Claude), azure-openai/vertex (realtime voice)
└── evals/          golden-transcript fixtures + scoring
```

### 4.1 LLM provider
**Reasoning agents (front desk brain, scribe extraction, inbox copilot, lead
nurture): Claude via AWS Bedrock.** BAA is covered by the existing AWS BAA — no
new vendor relationship, and traffic stays in-VPC. Use **prompt caching** on the
stable prefix (system prompt + clinic playbook + tool definitions); only the
live conversation varies. Realtime *voice* uses a separate speech model — see §5.

### 4.2 Tools
A tool is a typed function with a Zod input schema, a handler that calls a
`packages/api` procedure, and a **classification**:
- `autonomous` — executes immediately (e.g. `check_availability`, `get_faq`,
  `create_lead`, `send_appointment_link`).
- `requires_approval` — does **not** execute; creates an `approval_queue` row and
  returns "queued" to the agent (e.g. `propose_inventory_deduction`,
  `propose_task`, `draft_chart_note`).
- **Excluded** — refill approval, dose changes, order signing, and any
  collect/void/refund are simply never registered as tools for any agent.

Each agent's `tool_allowlist` further restricts which tools it may call. Every
call → one `ai_action` row + one `audit_event` row (`actor_kind = ai_agent`).

### 4.3 Doctrine enforcement (mechanical)
The `AI_NATIVE_OS_PLAN.md §6` doctrine is enforced in code, not by prompt:
1. Tool classification (above) — approval-gated tools physically cannot
   self-execute.
2. Excluded tools are absent from the registry — the model cannot call what
   isn't there.
3. `ai_action` append-only audit — every action is attributable and reviewable.
4. Deterministic gates (refill gate evaluator, eligibility engine, order signing)
   remain pure rule code in `packages/api/services` — AI may *read* their output
   but never replace them.

---

## 5. AI Receptionist

The flagship. One **agent brain** (front-desk `ai_agent`) drives three channels:
voice (realtime), SMS, and web chat. Voice is the hard part and gets `apps/voice`.

### 5.1 Telephony
Twilio Programmable Voice. Each clinic provisions a Twilio number stored as a
`channel_account` (`kind = voice`). A2P 10DLC registration per PLAN.md §7.

- **Inbound:** call → Twilio webhook to `apps/web` (`/api/webhooks/twilio/voice`)
  → returns TwiML that opens a **Media Stream** (bidirectional audio WebSocket)
  to `apps/voice`.
- **Outbound:** `packages/api` triggers a call via Twilio REST; same Media Stream
  bridge.

### 5.2 The voice loop (`apps/voice`)
A persistent Node service on **ECS Fargate** (not Lambda/serverless — the call
holds an open WS for its full duration). Per call it bridges two WebSockets:

```
Twilio Media Stream  ⇄  apps/voice  ⇄  Realtime speech model
   (μ-law audio)        (orchestrator)   (Azure OpenAI Realtime / Gemini Live)
```

- **Speech model:** a realtime speech-to-speech model handles STT, turn
  detection, barge-in, and TTS in one bidirectional stream — building those from
  raw STT+TTS parts is a latency tar pit. **Azure OpenAI Realtime** (Microsoft
  BAA) and **Gemini Live via Vertex** (Google Cloud BAA) are both BAA-eligible;
  pick one in the integration spike (§11). The model is configured with the
  front-desk system prompt + clinic playbook and the tool schemas.
- **"We own the voice loop" means:** `apps/voice` owns call orchestration,
  conversation state, the tool dispatch (function calls from the model route to
  `packages/ai` tools → `packages/api`), barge-in/transfer handling, and writes
  the audio recording + transcript to **our S3** (`phi-voice` bucket, SSE-KMS).
  The speech model is a swappable component, not the system of record.
- **Latency budget:** target < 800 ms response. Audio frames stream through;
  tool calls run concurrently with a spoken filler ("let me check that…").

### 5.3 Front-desk tools
`check_availability`, `book_appointment`, `reschedule_appointment`,
`cancel_appointment` (all resource-aware — see §10 booking engine),
`get_faq` (clinic playbook), `create_lead`, `capture_callback_request`,
`send_intake_link`, `send_payment_link`, `send_booking_confirmation`,
`escalate_to_staff` (warm transfer + context handoff), `leave_for_followup`.
All are `autonomous` except none here move money or touch clinical decisions —
booking is operational, not clinical. A clinical question → `escalate_to_staff`.

### 5.4 Recording, transcript, consent
At call start the agent plays a recording disclosure; `communication_consent` and
the caller's state determine `call_recording.consent_state` (one-party vs
two-party — see §8/§11). Recording streamed to `phi-voice` S3; transcript
assembled from model events into `call_transcript`; an AI summary is generated
post-call and attached to the `conversation` and (if a patient) the chart.

### 5.5 Handoff
`escalate_to_staff` either warm-transfers the live call to a staff phone
(Twilio `<Dial>`) or, if no one is available, creates a `task` + a
`conversation` entry with the transcript-so-far and a callback request.

### 5.6 SMS & web chat (same brain, non-realtime)
Inbound SMS/web-chat message → `conversation_message` → invokes the front-desk
agent runtime with Claude (Bedrock) directly (no realtime model needed). Same
tool layer, same playbook. Outbound checks `communication_consent` first. The
web-chat widget is an embeddable script (§7) talking to `apps/web` over WS.

---

## 6. AI Scribe

### 6.1 Phase A — draft-only (ships first)
1. **Capture:** provider records the visit in `apps/web` (browser/tablet
   `MediaRecorder`); chunks upload to `phi-voice` S3 via signed URLs.
2. **Transcribe:** Inngest job `scribe.transcribe` → Deepgram (batch, BAA) →
   `call_transcript`-style segments with speaker labels.
3. **Extract:** Inngest job `scribe.draft_note` → Claude (Bedrock) with a
   structured-output prompt → fills the **existing `chart_note.body` SOAP JSON
   shape** (PLAN.md §3) — subjective, objective, assessment, plan, plus detected
   protocol/dose/follow-up references.
4. **Review:** the draft opens in the existing charting editor flagged
   "AI draft." The provider edits and **signs** — signing locks the note and is a
   human action (PLAN.md immutability). Nothing is auto-signed.

`draft_chart_note` is a `requires_approval`-class output: the unsigned draft is
the approval surface; the provider's signature is the approval.

### 6.2 Phase B — action-triggering (later)
Same pipeline; the extraction additionally emits **proposals** into
`approval_queue`: `propose_inventory_deduction` (peptide units administered),
`propose_task` (follow-up callback), `propose_followup_appointment`,
`propose_charge` (against `service_catalog`). Each is a one-click confirm in the
post-visit review screen. None applies without human confirmation — and money/
refill/dose actions are never proposed (doctrine).

---

## 7. Communications — unified inbox

### 7.1 Channel adapters (`packages/integrations`)
Each adapter normalizes its channel into `conversation` / `conversation_message`
and resolves identity (match phone/email to a `patient` or `lead`; create a
`lead` if neither).

| Channel | Inbound | Outbound |
|---|---|---|
| SMS | Twilio webhook → `/api/webhooks/twilio/sms` | Twilio REST |
| Voice | §5 — call summary + transcript posted to the conversation | §5 |
| Email | SES inbound → SNS → `/api/webhooks/ses-inbound` | SES |
| Web chat | Widget WS → `apps/web` | Widget WS |
| Instagram / Facebook | Meta webhook → `/api/webhooks/meta` | Meta Graph API |
| Third-party leads | Lead-form webhook / inbound-email parse | n/a |

### 7.2 Inbox UI (`apps/web`)
A new route group `app/(authed)/inbox/` — conversation list (filters: channel,
assigned, unread, lead vs patient), thread view, composer with channel switch,
assignment, snooze/close, and the patient/lead context panel. Realtime via SSE
(or WS) from a `conversations.stream` subscription. Replaces the prototype's
`/queue/messages`.

### 7.3 AI inbox copilot
The `inbox_copilot` agent runs in **suggestion-only** mode: on an inbound
message it drafts a reply (Claude + conversation history + patient context) shown
as a dismissible suggestion in the composer. Staff edit and send — the agent
never sends on this surface. Logged as `ai_action`.

### 7.4 Consent
`communication_consent` is checked before every automated/agent-originated
outbound message. Inbound messages always allowed; a patient texting "STOP" on
SMS flips `communication_consent` to `opted_out` (handled by the SMS adapter).

---

## 8. Marketing & CRM

### 8.1 Lead pipeline
`app/(authed)/leads/` — a kanban over `lead.stage`, plus a lead detail view
(timeline of `conversation_message`s, `task`s, attribution). Leads convert to
`patient` via the existing patient-create flow, setting `converted_patient_id`.

### 8.2 Automation engine
`automation` = trigger → conditions → ordered steps. Executed **durably on
Inngest**:
- A domain event (`lead.created`, `appointment.no_show`, `invoice.payment_failed`,
  `protocol.cycle_ending`, etc.) is emitted to Inngest with **IDs only** (PLAN.md
  §1 — no PHI in event payloads).
- An Inngest function loads matching enabled `automation`s, creates an
  `automation_run`, and walks the steps — `wait` uses Inngest `step.sleep`,
  `send` dispatches via a channel adapter (consent-checked), `branch` evaluates
  conditions, `create_task` inserts a `task`.

**Built-in (`is_system`) automations:** speed-to-lead (instant reply to a new
lead), no-show recovery, lab/refill recall, post-visit review request,
dormant-patient winback, failed-payment recovery.

### 8.3 Campaigns & segments
`audience_segment.definition` is a query AST compiled to a parameterized,
RLS-scoped SQL query over patients/leads. A `campaign` sends a templated message
to a segment (bulk SMS/email via adapters, batched through Inngest, consent-
checked). `review_request` is a thin campaign type tracking `outcome`/`rating`.

---

## 9. Revenue

Extends — does not replace — PLAN.md's `program` / `patient_subscription` /
`invoice` / `payment_method`.

- **Packages & credits:** `package` → Stripe Price; purchase creates a
  `patient_package` + initial `credit_movement`. Redeeming a credit at checkout
  writes an offsetting `credit_movement` (append-only, never edited).
- **POS checkout:** a checkout screen in `apps/web` builds a cart from
  `service_catalog` items, applies package credits / discounts / gift cards, and
  charges via a Stripe **PaymentIntent**. Stripe **Terminal** (tap-to-pay) is an
  optional later add.
- **Gift cards:** `gift_card` with hashed codes; balance decremented at checkout.
- **Failed-card recovery:** Stripe `invoice.payment_failed` webhook → emits an
  event → the built-in failed-payment automation (§8.2).
- **PHI rule (PLAN.md):** Stripe descriptors/line items use program/service
  names only — never peptide names or clinical detail.

---

## 10. EMR changes

- **Task management:** the `task` table + an `app/(authed)/tasks/` queue and a
  patient/lead-scoped task panel. Tasks are created by staff or proposed by AI
  agents (`source = ai_agent`).
- **Good Faith Exam workflow:** `gfe_exam` per patient. A `service_catalog` item
  with `requires_gfe = true` is **blocked** at booking and at order time until a
  non-expired `gfe_exam` covers it — enforced as a deterministic gate in
  `packages/api/services` (same pattern as refill gates; not AI). Surfaces as a
  Cockpit blocker.
- **Booking engine:** upgrade the prototype calendar into a slot engine —
  resource/room/device-aware availability (uses PLAN.md's `resource` +
  `appointment_type`), configurable deposits (Stripe), and a contraindication
  pre-screen on online booking. This is what the AI receptionist's
  `check_availability` / `book_appointment` tools call, so staff and AI booking
  share one engine.
- **`service_catalog`:** the shared definition of what the clinic sells — powers
  booking durations, POS charges, scribe charge proposals, and packages.

---

## 11. Integrations & BAA matrix

The owned-voice-loop choice adds vendors; **every PHI-touching vendor must have a
BAA (or zero-retention enterprise terms) signed before any real PHI flows.**

| Vendor | Purpose | BAA path | Hardening |
|---|---|---|---|
| Twilio | Voice, SMS, Media Streams | Twilio BAA | A2P 10DLC per clinic; webhook signature verification |
| Azure OpenAI **or** Vertex Gemini | Realtime voice model | Microsoft BAA / Google Cloud BAA | Zero data retention; choose one in the spike below |
| AWS Bedrock (Claude) | Reasoning agents (front desk, scribe, copilot, nurture) | Covered by AWS BAA | In-VPC; prompt caching; no PHI in logs |
| Deepgram | Scribe transcription | Deepgram BAA | Batch mode; audio from our S3 only |
| Meta (Messenger/IG) | Social DM | Meta data terms | Treat as non-PHI channel; minimize |
| Stripe | Payments, POS, Terminal | Payment-processor carve-out (no BAA) | No PHI ever — program/service names only |
| Sfax, AWS SES | Pharmacy fax, email | Per PLAN.md | Per PLAN.md |

**Integration spike (before the AI receptionist phase):** prototype the
Twilio Media Stream ⇄ realtime-model bridge on both Azure OpenAI Realtime and
Vertex Gemini Live; measure latency, barge-in quality, function-calling
reliability, and BAA terms; pick one. This is the single highest-risk technical
unknown.

---

## 12. AI safety / doctrine enforcement (consolidated)

| Mechanism | Where |
|---|---|
| Tool classification (`autonomous` / `requires_approval`) | `packages/ai/tools` |
| Excluded tools (refill/dose/sign/money) absent from registry | `packages/ai/tools` |
| Per-agent `tool_allowlist` | `ai_agent` row |
| `approval_queue` — gated actions need human confirm | `packages/db`, `apps/web` review UIs |
| `ai_action` append-only audit (+ `audit_event` `actor_kind`) | `packages/db` (UPDATE/DELETE trigger) |
| Deterministic gates (refill, eligibility, GFE, order signing) stay pure rule code | `packages/api/services` |
| Re-auth for sensitive human actions (sign order, export) | PLAN.md §2 (unchanged) |

The line is fixed: **AI drafts, classifies, summarizes, routes, and prepares
structured objects; humans and deterministic rules decide.**

---

## 13. Build sequence

Maps to `AI_NATIVE_OS_PLAN.md §10`. Each phase is shippable.

1. **Foundation + monorepo + schema** — PLAN.md Phase 1 (auth, RLS tenancy,
   audit, Inngest, AWS) **plus** the §2 monorepo restructure **plus** the §3
   tables migrated. Nothing AI-facing yet.
2. **Product shell / pillar nav** — restructure `apps/web` navigation into the
   four pillars; replace mock data with tRPC for migrated domains.
3. **Communications + lead CRM** — `channel_account`, channel adapters, unified
   inbox UI, `lead` pipeline. SMS + email + web chat live. *Substrate for AI.*
4. **AI receptionist** — integration spike (§11) → `apps/voice` voice loop →
   front-desk agent + tools → SMS/web-chat brain → recordings/transcripts.
   Booking engine (§10) lands here since the agent depends on it.
5. **AI scribe — draft-only** (§6.1).
6. **Marketing & Revenue** — automation engine, campaigns, segments, built-in
   automations; packages/credits/gift cards/POS.
7. **AI scribe — action-triggering** (§6.2) — last, once `service_catalog`,
   charges, inventory, and `task` are all real.

GFE workflow and task management land alongside Phase 4–6 (booking and inbox
depend on them).

---

## 14. Testing & verification

- **Unit (Vitest):** rule engines (refill gates, GFE gate, segment compiler),
  tool input/output schemas, automation step evaluation.
- **Integration:** tRPC procedures against a transactional test DB; **RLS
  tests** — an agent/user scoped to clinic A cannot read clinic B (PLAN.md §11).
- **E2E (Playwright):** inbox send/receive across channels, lead → conversion,
  scribe draft → sign, booking via the engine, POS checkout, automation firing.
- **Voice-loop harness:** a simulated Twilio Media Stream replays recorded audio
  into `apps/voice`; assert on transcripts, tool calls, latency, and that no
  excluded tool is ever invoked.
- **AI agent evals:** golden-transcript fixtures in `packages/ai/evals` —
  booking, FAQ, escalation, scribe extraction accuracy — scored in CI; regressions
  block merge.
- **Doctrine assertions:** automated test that no agent's resolved toolset
  contains a refill/dose/sign/money tool, and that every `requires_approval` tool
  produces an `approval_queue` row instead of executing.
