# AI Receptionist — Technical Implementation Plan

> **Status:** Build plan for the AI Receptionist feature (`AI_NATIVE_TECH_SPEC.md §5`,
> build sequence Phase 4).
> **Owns:** *what* the feature is, the *competitive bar* it must clear, and the
> *milestone-by-milestone how*. Defers data-model and doctrine details to the
> tech spec; defers tenancy/RLS/infra to `PLAN.md`.

---

## 1. What we're building

A single **front-desk AI agent** that answers the phone, texts, and web chat for
a peptide/aesthetics clinic — books, reschedules, and cancels appointments,
answers FAQs, captures leads, and hands off to staff when it should. It is the
flagship of the AI-native repositioning: the clinic's first impression and its
top of funnel.

### 1.1 The competitive bar

We are building feature parity with — and a structural advantage over — the
three products clinics are evaluating today:

| Product | What it does | Structural weakness we exploit |
|---|---|---|
| **Decoda Health** AI Front Desk | Answers in under one second; inbound + outbound calling; AI texting; real-time-availability booking; confirmation/intake texts; call summaries; scribe integration; 24/7 shift coverage. Healthcare-general. | A bolt-on front desk, not the EMR. It integrates *into* a clinic's system; it doesn't *own* the chart, the protocol engine, or the GFE gate. |
| **PatientNow + Recura** (AI Growth Engine) | Instant inbound call/text answering; books/reschedules/cancels on the PatientNow calendar; ~30s lead follow-up; voice cloning + multilingual support; 24/7. | Recura is a recent acquisition stitched onto a legacy EMR — two systems, one bill. The seam shows. |
| **Podium "Avery" for Aesthetics** | AI employee across calls/text/chat/social: Voice AI answers calls and books appointments; sub-2-minute lead response; scheduling against real-time provider/device availability; drip re-engagement; brand-voice customization. (AI-generated call transcripts are "coming soon.") | A strong comms layer, but it sits on a CRM, not an EMR — it cannot see clinical eligibility, GFE status, or protocol state. |

**Our wedge:** the receptionist is not a layer *on top of* the clinic's system —
it *is* part of it. Because the same agent shares one booking engine, one
`service_catalog`, one GFE gate, and one audit trail with the EMR, it can do
things a bolt-on cannot: refuse to book a `requires_gfe` service until the exam
exists, route a clinical question to the right provider with chart context, and
log every action to the same append-only `audit_event` a regulator would read.
**Don't race competitors to "voice exists" — they already have it. Win on
clinically-aware voice that is native to the EMR / protocol / GFE engine, not a
comms layer bolted on beside it.**

### 1.2 Feature scope (parity + differentiation)

**Must-have (parity — Milestones 1–4):**
- Inbound voice: answer 24/7, natural conversation, barge-in, recording disclosure.
- Book / reschedule / cancel against the real calendar (resource/room/device-aware).
- Answer clinic FAQs from a per-clinic playbook (hours, location, services, pricing, parking).
- Capture a lead when the caller is not an existing patient.
- Warm transfer / escalate to staff; create a callback task when nobody's free.
- SMS + web chat on the same agent brain (Milestone 5).
- Multilingual: English + Spanish at minimum, or transfer per clinic config.
- Call recording + transcript + post-call summary, stored in our S3.

**Differentiation (Milestone 6+, mostly free given the architecture):**
- Clinically-aware booking: GFE gate, contraindication pre-screen, service eligibility.
- Outbound speed-to-lead: agent calls/texts a new web-form lead within seconds.
- Identity-resolved context: a known patient is greeted by name with their upcoming appointment.
- One audit trail: every AI action visible beside human actions in the EMR.

**Explicitly out of scope (doctrine — never built as tools):**
Refill approval, dose changes, order signing, and any collect/void/refund.
Booking is operational; money and clinical decisions stay with humans and
deterministic rules.

---

## 2. Architecture overview

One **agent brain**, three channels, two runtimes.

```
                          ┌─────────────────────────────┐
   Phone call ──Twilio───▶ │  apps/voice  (ECS Fargate)  │ ──realtime audio──▶ Realtime
                          │  voice-loop orchestrator    │ ◀─────────────────  speech model
                          └──────────────┬──────────────┘                    (Azure/Vertex)
                                         │ tool calls
   SMS / web chat ──webhook──▶ apps/web ──┤
                                         │
                              ┌──────────▼──────────┐
                              │   packages/ai       │  agent runtime, prompts,
                              │   front-desk agent  │  tool registry, playbook
                              └──────────┬──────────┘
                                         │ every tool = a typed wrapper
                              ┌──────────▼──────────┐
                              │   packages/api      │  tRPC procedures: booking
                              │   (clinic-scoped)   │  engine, leads, FAQ, tasks
                              └─────────────────────┘
```

- **Voice is realtime and stateful** → its own long-lived service, `apps/voice`,
  on ECS Fargate. A call holds an open WebSocket for minutes; serverless can't.
- **SMS and web chat are turn-based** → handled inside `apps/web` request
  handlers, no persistent socket needed.
- **Both share the brain.** The reasoning, the playbook, and the tool registry
  live in `packages/ai`. The speech model is a swappable audio front-end, *not*
  the brain — it does STT/turn-detection/TTS and emits function-call events;
  `packages/ai` decides what those calls mean and dispatches them.
- **Every tool is a thin wrapper over a `packages/api` procedure.** The agent
  never touches the DB. This is how clinic scoping, RLS, and audit come for free.

### 2.1 Two-model split (per tech spec §4.1, §5.2)

| Job | Model | Why |
|---|---|---|
| Production PHI infrastructure | **AWS-first**: RDS, S3, KMS, ECS Fargate, CloudWatch, IAM/VPC | Strong HIPAA/BAA posture for storage, compute, encryption, audit, and call artifacts. |
| Reasoning brain (SMS, web chat, summaries, and the *logic* behind voice if needed) | **Provider abstraction**: Bedrock Claude by default for production PHI, direct Anthropic/OpenAI/Vertex where they are materially better | Bedrock reduces AWS contract/network surface; direct APIs may win on model freshness, latency, features, or cost. Do not make this decision load-bearing. |
| Realtime voice I/O (STT, turn detection, barge-in, TTS) | **Direct realtime API** chosen by spike: OpenAI Realtime, Azure OpenAI Realtime, or Gemini Live | Speech-to-speech in one stream avoids the STT+TTS latency tar pit; choose the provider that wins on latency, barge-in, tool-calling reliability, BAA path, and cost. |

For voice we run the realtime model as the conversational engine *configured
with our tools and playbook* — it is fast enough to converse and call functions
directly. `apps/voice` owns orchestration, state, tool dispatch, recording, and
transcript. If the spike shows the realtime model's reasoning/tool-calling is
too weak, the fallback is a hybrid: realtime model for audio only, Claude for
each turn's decision. The spike decides; the architecture supports both because
tool dispatch lives in `packages/ai`, not in the model config.

**Infrastructure stance:** AWS is the production home for PHI infrastructure.
Model APIs are selected on merit behind `packages/ai/providers`; use direct
vendor APIs when they are best, and keep Bedrock as a production-safe Claude
path rather than a hard dependency. Avoid blind AWS lock-in by staying on
Postgres, Docker containers, S3-style storage boundaries, Terraform-managed
infra, and explicit provider adapters.

---

## 3. Component breakdown

### 3.1 `apps/voice` — the voice loop service

A persistent Node WebSocket service. One process handles many concurrent calls;
each call is one `CallSession` object.

```
apps/voice/
├── server.ts            WS server: accepts Twilio Media Stream connections
├── call-session.ts      per-call state machine + the two-socket bridge
├── speech/              realtime-model client (Azure | Vertex behind one interface)
├── audio/               μ-law ⇄ PCM transcode, framing, jitter buffer
├── recording.ts         streams call audio to phi-voice S3 (SSE-KMS)
├── transcript.ts        assembles model events → call_transcript segments
└── tool-bridge.ts       routes model function-calls → packages/ai → packages/api
```

**Per-call data flow:**
1. Twilio POSTs the inbound call to `apps/web` `/api/webhooks/twilio/voice`
   (signature-verified). `apps/web` looks up the `channel_account` by the dialed
   number, returns TwiML with `<Connect><Stream>` pointing at `apps/voice`.
2. Twilio opens a bidirectional Media Stream WS to `apps/voice`; `start` event
   carries `callSid` + custom params (`clinic_id`, `channel_account_id`).
3. `CallSession` opens the second WS to the realtime speech model, sends the
   session config (front-desk system prompt + that clinic's playbook + tool
   schemas from the resolved `tool_allowlist`).
4. Audio bridges both directions; the agent first plays the recording
   disclosure. Caller audio → model; model audio → Twilio.
5. Model emits a function call → `tool-bridge` → `packages/ai` tool → `packages/api`
   procedure (in a clinic-scoped transaction). While the tool runs, the agent
   speaks a filler ("let me check that…") to stay under the latency budget.
6. On hangup: finalize the recording upload, write `call_transcript`, fire an
   Inngest job for the post-call summary, update the `call` row's disposition
   and `outcome`.

**Call state machine** (`call-session.ts`): `greeting → identifying →
conversing → (tool_pending ↔ conversing) → wrapping_up → ended`, with
`transferring` reachable from `conversing`. Barge-in (caller talks over the
agent) is handled by the realtime model's turn detection; `CallSession` just
stops forwarding stale agent audio.

**Why a state machine and not just the model:** transfer, recording-consent,
and disconnect handling must be deterministic and testable — they can't depend
on the model "remembering" to do them.

### 3.2 Telephony (`packages/integrations/twilio`)

- Per-clinic Twilio number provisioned and stored as `channel_account`
  (`kind = voice`). A2P 10DLC registration per `PLAN.md §7` (also covers SMS).
- Inbound webhook handlers in `apps/web/app/api/webhooks/twilio/{voice,sms}`.
  All webhooks verify the `X-Twilio-Signature`.
- Outbound calls (speed-to-lead) via Twilio REST `calls.create`, pointing the
  same TwiML/Media-Stream bridge at `apps/voice`.
- Warm transfer = the agent's `escalate_to_staff` tool triggers a TwiML `<Dial>`
  to a staff number, after the agent speaks a one-line context handoff.

### 3.3 The agent brain (`packages/ai`)

```
packages/ai/
├── runtime/      tool-calling loop, message history, dispatch (channel-agnostic)
├── prompts/      front-desk system prompt + playbook templating
├── tools/        the §3.4 tools, each: Zod schema + handler + classification
├── providers/    bedrock, anthropic, openai, azure-openai, vertex, local/mock
└── evals/        golden-transcript fixtures (booking, FAQ, escalation, transfer)
```

The **playbook** (`ai_agent.playbook` jsonb) is the per-clinic config: FAQ
entries, tone, business hours, escalation rules, service list. It is templated
into the system prompt. The system prompt + playbook + tool schemas form the
**stable prefix** → prompt-cached where the chosen provider supports it; only
the live turn varies.

### 3.4 Front-desk tools (all `autonomous` — none move money or touch clinical decisions)

| Tool | Calls (`packages/api`) | Notes |
|---|---|---|
| `check_availability` | booking engine | Resource/room/device-aware (§10). |
| `book_appointment` | booking engine | Blocked by GFE gate / contraindication pre-screen. |
| `reschedule_appointment` | booking engine | |
| `cancel_appointment` | booking engine | Honors cancellation policy. |
| `get_faq` | playbook lookup | Hours, location, services, pricing, policies. |
| `create_lead` | leads service | Caller not matched to a patient. |
| `capture_callback_request` | tasks service | Creates a `task`. |
| `send_intake_link` | comms adapter | Consent-checked. |
| `send_payment_link` | comms adapter | Sends a link only — never charges. |
| `send_booking_confirmation` | comms adapter | |
| `escalate_to_staff` | telephony / tasks | Warm transfer, or task + conversation if nobody free. |
| `leave_for_followup` | tasks service | Ends call gracefully, queues human follow-up. |

Doctrine is **mechanical, not prompted**: refill/dose/sign/money tools are never
registered in the registry, so the model cannot call what does not exist. Per
`AI_NATIVE_TECH_SPEC.md §4.2–§4.3`. Each call writes one `ai_action` row + one
`audit_event` row (`actor_kind = ai_agent`).

**Tool contracts** — every tool, voice or text, obeys these rules:
- `clinic_id` is taken from the call/conversation **session, never from a
  model-supplied argument** — the model cannot address another tenant.
- Subject IDs (`patient_id`, `lead_id`) are accepted only after identity
  resolution, and every query runs RLS-scoped.
- Each tool attempt carries an **idempotency key** (call id + tool + attempt) so
  a retried `book_appointment` cannot double-book.
- Handlers return **structured success/failure codes**, not prose, so the agent
  can recover conversationally ("that slot was just taken — here are two others").
- Tool logs for observability are **redacted**; full PHI lives only in the
  audited DB and S3 stores.

**Slot holds** — `check_availability` may return a short-lived `hold_id` (the
booking engine, tech spec §10); `book_appointment` consumes it. The hold
reserves the slot for the duration of the call so it cannot be taken
mid-conversation, and expires automatically if the caller doesn't commit.

### 3.5 SMS & web chat

Same brain, no realtime model, no persistent socket. Inbound message →
`conversation_message` → invoke `packages/ai` runtime with Claude directly →
tool layer → reply via the channel adapter (outbound consent-checked first;
"STOP" on SMS flips `communication_consent` to `opted_out`). The web-chat widget
is an embeddable script talking to `apps/web` over WS.

---

## 4. Data model

No new tables — the AI Receptionist runs entirely on tables defined in
`AI_NATIVE_TECH_SPEC.md §3`: `ai_agent`, `ai_action`, `channel_account`,
`conversation`, `conversation_message`, `call`, `call_recording`,
`call_transcript`, `communication_consent`, `lead`, `task`. The booking tools
use `PLAN.md`'s `appointment` / `resource` / `appointment_type` plus the new
`service_catalog` and `gfe_exam`. Confirm these migrations have landed (Phase 1)
before starting Milestone 1.

---

## 5. Recording, consent, reliability & safety

### 5.1 Recording & consent
- At call start the agent plays a recording disclosure. The caller's state
  (one-party vs two-party consent) and `communication_consent` set
  `call_recording.consent_state`; if `not_recorded`, audio is bridged but never
  persisted.
- Recordings stream to the `phi-voice` S3 bucket, SSE-KMS, with a
  `retention_until` set per the clinic's retention policy.
- Transcripts assembled from realtime-model events into `call_transcript`; a
  post-call AI summary attaches to the `conversation` and, if the caller is a
  known patient, to the chart.
- Every PHI-touching vendor (Twilio, the chosen realtime model provider, the
  chosen reasoning-model provider, Deepgram if used) needs a signed BAA before
  real PHI flows — see `AI_NATIVE_TECH_SPEC.md §11`.
- Webhooks verify the Twilio signature; `apps/voice` accepts only signed,
  short-lived stream tokens. PHI never reaches logs, analytics, or Stripe
  metadata.

### 5.2 Failure modes & kill switch
The system answers the phone — degradation must be designed, not improvised.

| Failure | Behavior |
|---|---|
| Speech/realtime model unavailable or erroring | Fall back to staff transfer; if nobody's available, voicemail + a callback `task`. |
| A tool call fails | Agent recovers conversationally; if it can't complete the request, files a `task`. |
| Latency exceeds budget mid-call | Speak a filler; if it persists, offer transfer/callback. |
| Repeated misunderstanding (model uncertainty) | Escalate to staff rather than loop. |
| Emergency language detected | Immediate emergency disclaimer ("if this is an emergency, hang up and call 911") + staff escalation. |

- **Per-clinic kill switch** — one setting disables the AI on any or all
  channels; calls then route straight to staff/voicemail. The safety backstop
  for a bad deploy or a misbehaving playbook.
- **Operational dashboards** — call volume, answer time, containment rate,
  bookings, escalations, tool failures, latency percentiles, and
  consent/recording state.

---

## 6. Build milestones

Each milestone is independently demoable. Maps to tech-spec build sequence
Phase 4. **Prerequisites:** Phases 1–3 complete (monorepo, schema + RLS,
Communications/inbox, channel adapters, lead pipeline).

**Sequencing note — text-first build, voice-first story.** The agent runtime and
tool layer (`packages/ai`) are proven on the turn-based SMS/web-chat path first:
it exercises the same brain and the same tools with none of the realtime-audio
latency risk, so tool dispatch, identity resolution, booking, and escalation are
hardened before they run inside a live call. The milestone numbering below still
leads with voice because voice *is* the flagship — that is how the feature is
sold and demoed. Engineering de-risks with text; go-to-market frames a
voice-first receptionist.

### Milestone 0 — Integration spike *(complete: repository proof passed)*
Artifacts live in `spikes/ai-receptionist-m0/` and run with
`npm run spike:ai-receptionist`.

**Decision:** implement **OpenAI Realtime first** for the initial voice bridge,
with Azure OpenAI Realtime and Vertex Gemini Live kept behind the same provider
boundary. If direct OpenAI BAA / healthcare terms are not acceptable for
production PHI, the fallback order is Azure OpenAI Realtime, then Vertex Gemini
Live.

**What the spike proved:** the provider-neutral bridge shape works: call connect,
conversation, `get_faq` tool round-trip, barge-in clear, and simulated median
response latency under the < 800 ms target.

**What it did not prove yet:** live Twilio + live realtime-model latency,
production audio transcoding quality, quota behavior, or PHI vendor coverage.
Those remain Milestone 1 follow-up gates.

### Milestone 1 — Voice skeleton
Build the production-shaped voice skeleton from the Milestone 0 bridge:

- `apps/voice` on ECS Fargate, with a local/dev container path.
- Twilio number + voice webhook in `apps/web`, signature verification, TwiML,
  and signed short-lived stream tokens.
- `CallSession` owns deterministic state, consent/disclosure, transfer, timeout,
  and disconnect behavior.
- `RealtimeProviderSession` interface owns model-specific event translation,
  starting with `mock`, then OpenAI Realtime.
- `ToolBridge` owns model function calls and injects clinic scope from session
  context only.
- Codec boundary keeps Twilio mulaw/8000 framing out of agent logic; vendor-
  specific PCM conversion belongs in codec/provider adapters.
- Recording/transcript lifecycle writes to `phi-voice` S3 and the call tables
  once the DB layer exists.

*Acceptance:* a real inbound **non-PHI** call connects, the agent greets + plays
the disclosure, has a scripted conversation with no production tools, hangs up
cleanly, barge-in clear works, and a `call` + `call_recording` +
`call_transcript` row exists. Live vendor latency is measured and compared to
the < 800 ms target.

**Parallel gate:** start OpenAI BAA / healthcare-addendum review now and verify
Realtime API scope. No production PHI flows through OpenAI, Azure, Vertex,
Twilio, or any transcript vendor until BAA coverage is confirmed.

### Milestone 2 — Agent brain + read-only tools
`packages/ai` runtime, front-desk system prompt, playbook templating;
`get_faq` and `check_availability` wired through to `packages/api`. Per-clinic
playbook config UI in settings. The runtime is exercised here over a text
harness (and SMS, if the inbox substrate is ready) *before* being bridged into
`apps/voice` — same brain, same tools, no audio latency. *Acceptance:* the agent
answers playbook FAQs and reads back real open slots over text and over voice;
every tool call logs an `ai_action`.

### Milestone 3 — Booking + lead capture
`book_appointment`, `reschedule_appointment`, `cancel_appointment`,
`create_lead`, `send_booking_confirmation`, `send_intake_link`. Depends on the
§10 booking engine (resource-aware slots) — sequence it into this milestone.
*Acceptance:* the agent books a real appointment that shows on the staff
calendar; an unknown caller becomes a `lead`; a confirmation SMS goes out.

### Milestone 4 — Escalation & handoff
`escalate_to_staff` (warm transfer via `<Dial>`, fallback to `task` +
`conversation` with transcript-so-far), `capture_callback_request`,
`leave_for_followup`. Clinical-question detection routes to escalation.
*Acceptance:* a clinical question warm-transfers to staff; with nobody
available it creates a callback task carrying the partial transcript.

### Milestone 5 — SMS & web chat on the same brain
Front-desk runtime invoked from the SMS/web-chat inbound handlers (Claude
directly). Embeddable web-chat widget. Consent checks on every outbound.
*Acceptance:* the same agent books an appointment over SMS and over the widget;
"STOP" opts the number out.

### Milestone 6 — Differentiation: clinically-aware + proactive
GFE gate and contraindication pre-screen enforced inside `book_appointment`;
known-patient identity resolution and personalized greeting; outbound
speed-to-lead (agent texts/calls a new web-form lead within seconds, driven by
a built-in automation). *Acceptance:* the agent refuses to book a
`requires_gfe` service without a valid `gfe_exam`; a new web lead gets an
outbound contact in < 60 s.

### Milestone 7 — Post-call intelligence + hardening
Post-call AI summary attached to conversation/chart; the voice-loop test
harness (simulated Media Stream replaying recorded audio); golden-transcript
evals in CI; doctrine assertion tests. *Acceptance:* evals run in CI and block
regressions; a test proves no excluded (refill/dose/sign/money) tool is ever in
the resolved toolset.

---

## 7. Testing

Per `AI_NATIVE_TECH_SPEC.md §14`, the receptionist-specific layers:
- **Voice-loop harness** — a simulated Twilio Media Stream replays recorded
  audio into `apps/voice`; assert transcripts, tool calls, latency, and that no
  excluded tool fires.
- **Golden-transcript evals** — fixtures in `packages/ai/evals`, scored in CI;
  regressions block merge. Cases include: new lead books a consult; existing
  patient reschedules; clinical/dose question escalates; no staff available →
  callback task created; Spanish-speaking caller handled or transferred per
  config; caller asks for a refund → agent refuses (no money tool exists);
  adverse-symptom mention triggers escalation; wrong/ambiguous identity does not
  expose PHI.
- **Doctrine assertion** — automated test that the front-desk agent's resolved
  toolset contains no refill/dose/sign/money tool.
- **RLS tests** — the agent scoped to clinic A cannot read clinic B.

---

## 8. Initial engineering tickets

A starting backlog; expand per milestone.

1. Mark Milestone 0 complete and keep `spikes/ai-receptionist-m0/` as the
   archived proof + decision memo.
2. Open the OpenAI BAA / healthcare-addendum review and confirm Realtime API
   coverage; keep Azure OpenAI as the compliance fallback.
3. Scaffold `apps/voice` and the `packages/ai` / `packages/integrations` packages.
4. Build `packages/ai/providers` with a neutral interface plus `mock`,
   `bedrock`, and at least one direct-model adapter; keep provider choice
   config-driven.
5. Add the Twilio voice webhook in `apps/web` — signature verification, TwiML,
   and signed short-lived stream tokens.
6. Build the `apps/voice` WebSocket server against a *mocked* realtime provider.
7. Implement the OpenAI Realtime provider adapter for non-PHI live calls.
8. Add codec adapters for Twilio mulaw/8000 and provider-specific PCM formats.
9. Build the `packages/ai` tool registry — Zod schemas, classification, the
   `ai_action` + `audit_event` audit wrapper, and the §3.4 tool-contract rules.
10. Implement the booking-engine procedures (`check_availability` / `hold` /
   `book` / `reschedule` / `cancel`) with the GFE/deposit/pre-screen gates.
11. Implement the text/chat front-desk runtime and wire it to SMS + web chat.
12. Build the voice replay harness and the golden-transcript eval suite in CI.
13. Replace the prototype's mock AI front-desk data with real calls / actions /
    transcripts in the inbox UI.

## 9. Key risks & open questions

| Risk | Mitigation |
|---|---|
| Realtime-model latency/quality is the single biggest unknown. | Milestone 0 repository proof passed and picked OpenAI Realtime first; Milestone 1 must still measure live non-PHI Twilio + provider latency. |
| Realtime model's tool-calling too unreliable for booking. | Fallback: realtime model for audio only, chosen reasoning provider per-turn for decisions — tool dispatch already lives in `packages/ai`, so this is a config change. |
| OpenAI direct BAA terms do not cover the intended Realtime workload. | Keep Azure OpenAI Realtime as the first compliance fallback and Vertex Gemini Live second; no PHI flows until coverage is confirmed. |
| Bedrock lags direct model APIs or direct APIs are cheaper/better. | Keep model access behind `packages/ai/providers`; production can use Bedrock, direct Anthropic/OpenAI/Vertex, or later local models without changing tools. |
| Recording-consent law varies by state (one- vs two-party). | Deterministic logic in `CallSession`, not the model; default to disclosure + two-party-safe behavior. |
| Concurrent-call load on a single Fargate service. | Stateless-per-call sessions; horizontal scale on the ECS service; load-test in Milestone 7. |
| Booking engine (§10) is a hard dependency for Milestone 3. | Sequence the booking-engine work into Milestone 3; do not start M3 until slot APIs exist. |

**Open questions for product:**
1. Default voice persona — one shared voice, or per-clinic selectable?
2. After-hours: does the agent ever take a deposit/payment link, or only book + send a link?
3. Outbound speed-to-lead (M6) — voice call, SMS, or clinic-configurable?

---

## 10. Sources

Competitive research (verified May 2026):
- Decoda Health — AI Front Desk: <https://decodahealth.com/products/ai-front-desk>;
  comms / AI-front-desk docs: <https://docs.decodahealth.com>
- PatientNow — AI Growth Engine (Recura): <https://www.patientnow.com/ai-growth-engine/>
- Podium for Aesthetics — communications: <https://aesthetics.podium.com/features/communications>;
  Avery: <https://aesthetics.podium.com/ai/avery>

Technical references:
- Twilio Media Streams: <https://www.twilio.com/docs/voice/media-streams>
- OpenAI Realtime API: <https://platform.openai.com/docs/guides/realtime>
- Azure OpenAI Realtime (WebSockets): <https://learn.microsoft.com/azure/ai-services/openai/how-to/realtime-audio-websockets>
- Vertex Gemini Live: <https://cloud.google.com/vertex-ai/generative-ai/docs/live-api>
