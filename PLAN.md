# Peptide-Clinic Operating System — MVP Technical Implementation Plan

## Context

We are building a vertical EMR + practice-management SaaS for peptide-prescribing med spas and health clinics. The wedge against PatientNow (aesthetic-strong but EMR-weak), Cerbo (functional-medicine-strong but complex), and OptiMantra (peptide-aware but UX-clunky) is a **protocol-first operating system**: every screen and feature feeds a single Protocol Cockpit that answers *"who needs action today and what blocks them?"*

The product is marketed as **four workflows**, not twelve modules:

1. **Run protocols** — charting, templates, consents, refill gates
2. **Control meds** — pharmacy packets, inventory, lot traceability
3. **Keep patients moving** — portal, labs, side effects, payments
4. **See the business** — MRR, refills due, overdue labs, inventory aging, churn/conversion

Target pilot: **16 weeks** with a 3-engineer team. Pilot success = one paying peptide clinic with ≥20 active patients running ≥3 protocols, with daily active use of the Cockpit and full refill workflow.

---

## 1. Stack & Infrastructure

### Application stack
- **Framework:** Next.js 15 (App Router) — RSC for read-heavy views (Cockpit, dashboards), client components for interactive surfaces (charting, portal forms).
- **Language:** TypeScript strict mode end-to-end.
- **API layer:** tRPC v11 — type-safe RPC between Next.js client and server; eliminates contract drift.
- **ORM:** Drizzle — SQL-first, fast, type-safe, lightweight migrations via `drizzle-kit`.
- **Database:** PostgreSQL 16 (RDS) — Row-Level Security (RLS) policies for tenant isolation, JSONB for flexible protocol templates and chart parts.
- **Validation:** Zod — shared schemas between tRPC, forms, and DB.
- **Forms:** React Hook Form + Zod resolvers.
- **UI:** Tailwind CSS + shadcn/ui (Radix primitives) — accessible defaults, ownable component code.
- **State:** TanStack Query (via tRPC), Zustand for cross-component client state (Cockpit filters, etc.).
- **Background jobs:** Inngest — durable, observable jobs (refill reminders, lab-overdue alerts, fax retry, billing webhooks). HIPAA-capable, signs BAA on enterprise tier.
- **File handling:** S3 with SSE-KMS, server-issued signed URLs (never raw S3 ARNs to clients).
- **Testing:** Vitest (unit), Playwright (E2E), Drizzle test DB with transactional rollback.
- **Monorepo:** Turborepo with `apps/web`, `packages/db`, `packages/api`, `packages/ui`, `packages/config`.

### Vendor stack
Every vendor that touches PHI must sign a BAA before pilot. Stripe is the lone exception — it operates under HIPAA's payment-processor carve-out (§164.502(e)(1)(ii)) and does not sign BAAs; mitigation is keeping PHI out of Stripe entirely.

| Concern | Vendor | BAA | Notes / hardening required |
|---|---|---|---|
| Compute / hosting | AWS (ECS Fargate, ALB, RDS, S3, CloudFront, SES, KMS, Secrets Manager) | Yes — single AWS BAA | HIPAA-eligible services only. |
| Auth | WorkOS | Yes — Enterprise tier | Organizations = clinics. Roles, SSO, MFA, audit logs, directory sync. |
| Payments | Stripe | **No** — payment-processor carve-out | Subscriptions, invoices, payment links, card-on-file, text-to-pay. **No PHI ever sent to Stripe** — invoice descriptors and metadata use only program names ("Wellness Program — Tier B"), never peptide names, diagnoses, or clinical data. Patient name + email + phone are PII but allowed as Customer fields. Verify Stripe approves the business under restricted-business review before live mode. |
| Secure fax | Sfax (J2) | Yes | Outbound pharmacy packets, inbound order acknowledgments. |
| SMS | Twilio Programmable Messaging | Yes | Appointment reminders, portal-message notifications. **No PHI in SMS body** — only "you have a message in your portal." |
| Transactional email | AWS SES | Yes (covered by AWS BAA) | Same PHI-minimization rule as SMS for notification emails; full content allowed only in messages that explicitly require it (e.g., chart exports the patient requested). |
| Background jobs | Inngest | Yes — Enterprise tier | **Hardening: never put PHI in event payloads or step outputs.** Pass only IDs (`patientId`, `orderId`, etc.); re-hydrate from DB inside the function under the proper RLS transaction context. Alternative: self-host Inngest. |
| Error monitoring | Sentry | Yes — verify on Business+ billing channel | PII/PHI scrubber configured at SDK level (`beforeSend`). **Disable: request bodies, URL query capture, DOM text capture, breadcrumb console messages.** Allowlist tags only. |
| Product analytics | PostHog (Cloud, Scale tier with HIPAA add-on) | Yes — verify in writing on chosen tier | **Disable by default: session replay, autocapture (or allowlist specific events), property autocapture, request body capture, URL query string capture.** Identify by `clinicId` and pseudonymous `patient_pseudo_id` (HMAC of patient ID + per-clinic salt); never names, DOBs, or clinical fields. |
| Compliance evidence | Vanta (deferred to month 6+) | Vendor relationship (not a PHI processor) | Automates SOC 2 evidence collection. |

### Infrastructure (AWS, single region us-east-1 to start)
- **Networking:** VPC with public/private subnets across 3 AZs. ALB in public subnets, ECS tasks + RDS in private subnets.
- **Compute:** ECS Fargate behind ALB. Single Next.js service, autoscaling on CPU. Inngest runs as managed cloud (not self-hosted).
- **Database:** RDS Postgres 16, Multi-AZ, encrypted at rest (KMS), automated backups (35-day retention), Point-in-Time Recovery enabled.
- **Object storage:** S3 buckets — `phi-documents` (consents, lab PDFs, packet PDFs), `phi-photos` (V1), `phi-archive` (immutable audit/export archives), `app-static` (non-PHI). All PHI buckets: SSE-KMS, bucket policies denying unencrypted PUT, public access blocked, versioning enabled. `phi-archive` additionally uses **S3 Object Lock in compliance mode** for immutability. (No MFA Delete — it's operationally awkward and blocks legitimate automation.)
- **CDN:** CloudFront in front of Next.js (with HIPAA configuration — CloudFront is BAA-eligible).
- **Secrets:** AWS Secrets Manager (DB creds, third-party API keys), rotated quarterly.
- **DNS / TLS:** Route53 + ACM (TLS 1.2 minimum, prefer 1.3).
- **Logging — three streams with different retention:**
  - `audit_event` table (PHI access audit, see §2/§3): **6 years**, then archived to `phi-archive` with Object Lock.
  - CloudTrail (AWS API audit, account-level activity): **1 year** in CloudWatch + S3 archive 3 years.
  - CloudWatch app logs (operational only, must be PHI-free): **30 days**. Long retention here is expensive and becomes a liability if PHI ever slips in. Treat any PHI-in-applog as an incident.
- **CI/CD:** GitHub Actions → ECR → ECS. Required checks: typecheck, unit tests, Drizzle migration dry-run, Playwright smoke suite on PR.
- **Environments:** `dev` (synthetic data only, no PHI), `staging` (sanitized snapshot, no PHI), `prod` (real PHI, BAA-covered access only).

### Local dev
- Docker Compose: Postgres 16 + Inngest dev server + Mailpit (email).
- `.env.example` checked in; real secrets via 1Password CLI for staff.

---

## 2. Multi-tenancy & Security Architecture (Day 0)

The single most important architectural decision, baked in before any feature code.

### Tenancy model
- **Shared DB, shared schema, row-level isolation by `clinic_id`.** Every PHI-bearing table has a non-null `clinic_id` column with a foreign key to `clinic`. Patients belong to exactly one clinic. Users belong to one or more clinics via `clinic_membership` (a user may staff multiple clinics).
- **Postgres Row-Level Security (RLS)** enabled on every PHI table. RLS policies enforce `clinic_id = current_setting('app.current_clinic_id')::uuid`.
- **`SET LOCAL` is transaction-scoped.** Therefore: **every clinic-scoped tRPC procedure MUST run inside a single Drizzle transaction**, and the transaction MUST begin with `SET LOCAL app.current_clinic_id = ...; SET LOCAL app.current_user_id = ...; SET LOCAL app.current_role = ...;` before any query. The `clinicScopedProcedure` middleware enforces this — procedure handlers receive a transaction-bound `ctx.tx` and `ctx.db` is removed from context to prevent accidental out-of-transaction queries. A lint rule forbids importing the raw `db` instance inside `packages/api/src/router/`.
- **System rows pattern.** There is a single canonical `SYSTEM_CLINIC_ID` UUID (constant, committed) for shared records like system-provided protocol templates and the global pharmacy directory. A second RLS policy on relevant tables grants `SELECT` (not `INSERT`/`UPDATE`/`DELETE`) when `clinic_id = SYSTEM_CLINIC_ID`. No `clinic_id IS NULL` rows are allowed — this avoids the easy footgun of policies failing open on NULLs. Writes to system rows go through a separate procedure path guarded by an `internal_admin` role outside any clinic context.
- **Why RLS not just app-layer filtering:** defense in depth. An app-layer bug that forgets a `WHERE clinic_id =` clause still cannot leak data across tenants because the DB itself refuses to return rows. This is non-negotiable for HIPAA.

### Immutability of clinical records (medico-legal standard)
Clinical and financial records are **not** soft-deletable in the normal CRUD sense. The plan uses different lifecycle primitives per record type:
- `chart_note` — once signed, **locked**. Modifications appear as `addenda` (a JSONB array of timestamped, authored entries); no edits to body. Unsigned drafts can be deleted by their author within the same session.
- `consent_signature` — never deleted. A new signature supersedes an older one; old ones remain queryable.
- `consent_template` — `retired_at` (not deleted). Existing signatures pin to the version that was signed.
- `medication_order` — status transitions only (`draft → pending_signature → signed → sent → acknowledged → dispensed`, plus `cancelled` as a terminal state with reason). No deletion after `signed`.
- `inventory_movement` — append-only. Mistakes are corrected by an offsetting movement (`kind = adjust`, with reference to the original and a reason).
- `audit_event` — append-only, enforced by a Postgres trigger that rejects `UPDATE` and `DELETE`.
- `patient` — soft delete allowed via `archived_at` (not full deletion) until pilot offboarding tooling matures.

A `deleted_at` soft-delete column appears only on operationally administrative records where genuine deletion is reasonable (e.g., `appointment_type` retired by an owner, `intake_form_template` unused).

### Roles (RBAC)
Roles are defined per-clinic on `clinic_membership`:
- `owner` — sees business dashboard, billing, settings, all clinical data.
- `provider` — full clinical access for patients assigned to them or unassigned; can sign orders.
- `medical_assistant` — patient intake, vitals, scheduling, message triage; cannot sign orders.
- `front_desk` — scheduling, payments, intake; no chart access beyond demographics and appointment notes.
- `billing` — invoices, refunds, payment links; no clinical chart access.

Permissions enforced at three layers:
1. **DB layer** — RLS policies check `clinic_id` (hard isolation between tenants).
2. **tRPC middleware** — `requireRole(['provider', 'owner'])` on every protected procedure.
3. **UI** — navigation and CTAs gated by current role from the session.

### Audit log
- Single append-only `audit_event` table: `id`, `clinic_id`, `actor_user_id`, `actor_role`, `action`, `entity_type`, `entity_id`, `metadata jsonb`, `ip`, `user_agent`, `created_at`. No updates, no deletes (enforced via Postgres trigger that rejects UPDATE/DELETE).
- **What gets logged:** every PHI read of a patient chart, every chart write, every consent signed, every order created/signed/sent, every login/logout, every role change, every export.
- **How:** tRPC middleware wraps every PHI-touching procedure and writes to `audit_event` post-success. Reads of patient lists are batched (one audit row per list view, not per row).
- **Retention:** 6 years (HIPAA minimum). After 1 year in primary table, archive to S3 with Object Lock (compliance mode).
- **Querying:** dedicated `/admin/audit` page for clinic owners (own clinic only) and a separate internal-staff audit explorer (with break-glass logging of its own use).

### Encryption
- **At rest:** RDS-level encryption via KMS (CMK per environment). S3 SSE-KMS on all PHI buckets.
- **In transit:** TLS 1.2+ everywhere — ALB, RDS connection, S3, all third-party APIs. HSTS enabled.
- **Application-level encryption** for the most sensitive fields: SSN (if ever collected), DEA numbers, NPI numbers, government IDs. Implemented via a small `encryptedColumn()` helper using AWS KMS envelope encryption. Stored ciphertext in DB, never in logs.
- **Key rotation:** KMS automatic annual rotation on the data CMK.

### Session & auth
- WorkOS hosts authentication. Session cookies are HTTP-only, Secure, SameSite=Lax, signed with rotating server secret.
- Session lifetime: 12 hours of idle, 24 hours absolute. Re-auth required for sensitive actions (signing orders, changing payment methods, exporting records).
- MFA mandatory for `provider` and `owner` roles. Configurable for others by clinic policy.

### PHI scrubbing in logs and telemetry
- Sentry: `beforeSend` strips known PHI keys (`firstName`, `lastName`, `dob`, `email`, `phone`, `chartNote`, `protocolNotes`, etc.) and any value matching obvious PII patterns (emails, phone numbers).
- PostHog: events identify by `clinic_id` and pseudonymous `patient_pseudo_id` (HMAC of patient ID + per-clinic salt). Never log patient names, DOBs, or clinical content as event properties.
- App logs (Winston/Pino) at INFO level must not contain PHI. PHI-touching debug logs gated behind a feature flag, disabled in prod.

### Patient rights (HIPAA §164.524)
Built-in support from day one:
- **Right of access** — patient can request full chart export via portal. Generates a complete PDF + structured JSON within 30 days (we'll auto-generate in <5 min).
- **Right to amend** — patient can flag a record for correction; provider reviews and either amends (with audit trail of old/new) or rejects with reason.
- **Right to restrict** — patient can request restrictions on disclosures (logged, enforced manually with provider awareness — not fully automated in MVP).
- **Accounting of disclosures** — derivable from `audit_event` filtered to external-disclosure actions.

### Exportable record
- Generate a complete chart export (PDF + JSON) for any patient on demand. Used for: patient access requests, clinic offboarding, provider record requests, malpractice or audit response.
- Implemented as an Inngest job; result is a signed-URL ZIP delivered to the requester.

---

## 3. Data Model

Tables (Drizzle schemas in `packages/db/schema/`). Every PHI table has `clinic_id`, `created_at`, `updated_at`, and an RLS policy on `clinic_id`. **`deleted_at` only appears on the administrative tables noted in §2 immutability rules** — clinical and financial tables use status transitions, addenda, or offsetting entries.

### Tenant & identity
- `clinic` — id, name, slug, address, phone, timezone, settings (jsonb), stripe_account_id, sfax_account_id, status.
- `user` (staff) — id, workos_user_id, email, name, phone, mfa_enrolled_at, last_login_at. (NOT clinic-scoped — users join clinics via membership.)
- `clinic_membership` — id, clinic_id, user_id, role (`owner` | `provider` | `medical_assistant` | `front_desk` | `billing`), npi (nullable), dea (nullable, encrypted), license_states (jsonb), signature_image_s3_key, status, invited_at, activated_at.

### Patient identity (separate from staff auth)
- `patient_auth` — id, email (unique, citext), phone (nullable, E.164), password_hash (nullable — magic-link primary), magic_link_token_hash (nullable, ephemeral), magic_link_expires_at, last_login_at, failed_attempts, locked_until, created_at. Not clinic-scoped (a person can be a patient at multiple clinics over time, though most are not).
- `patient_membership` — id, clinic_id, patient_auth_id, patient_id (FK to `patient`), status (`active` | `inactive`), portal_invited_at, portal_activated_at. Joins an authenticated portal identity to a clinical `patient` record at a specific clinic. RLS on this table is on `clinic_id` for staff; portal procedures use a different middleware (`patientScopedProcedure`) that resolves `patient_auth_id` from the portal session and joins to `patient_membership` to determine which clinics the patient can act in.

### Patient & clinical
- `patient` — id, clinic_id, mrn, first_name, last_name, preferred_name, dob, sex, gender_identity, pronouns, email, phone, address, emergency_contact, source (jsonb — referral source), status, intake_completed_at.
- `patient_assignment` — patient_id, provider_user_id, assigned_at (a patient may have multiple providers; one is `primary`).
- `medical_history` — patient_id, allergies (jsonb), medications (jsonb), conditions (jsonb), surgeries (jsonb), family_history (jsonb), social_history (jsonb), last_reviewed_at, last_reviewed_by.
- `chart_note` — id, clinic_id, patient_id, author_user_id, visit_type, template_id, body (jsonb — structured SOAP), addenda (jsonb), signed_at, signed_by, locked.
- `consent_template` — id, clinic_id, name, version, body_md, requires_witness, retired_at.
- `consent_signature` — id, clinic_id, patient_id, template_id, template_version, signed_at, signature_image_s3_key, ip, user_agent, witness_user_id.

### Protocol engine
- `protocol_template` — id, clinic_id (nullable for system-wide), name, version, category (`weight_loss` | `longevity` | `recovery` | `hormone` | `other`), eligibility_rules (jsonb), required_intake_questions (jsonb), required_labs (jsonb), default_dosing_schedule (jsonb), titration_rules (jsonb), follow_up_cadence_days, refill_gate_rules (jsonb), monitoring_questions (jsonb), default_consent_template_ids (jsonb), retired_at.
- `patient_protocol` — id, clinic_id, patient_id, template_id, template_version, started_at, ended_at, end_reason, current_dose (jsonb), titration_state (jsonb), pharmacy_id, custom_overrides (jsonb), status (`active` | `paused` | `discontinued` | `completed`).
- `protocol_event` — id, clinic_id, patient_protocol_id, kind (`dose_change` | `pause` | `resume` | `discontinue` | `refill_approved` | `note`), payload (jsonb — including reason), actor_user_id, occurred_at.

### Orders & medications
- `medication_order` — id, clinic_id, patient_id, patient_protocol_id (nullable), peptide_name, concentration, dose, route, frequency, cycle_length_days, taper_plan (jsonb), pharmacy_id, quantity, refills, status (`draft` | `pending_signature` | `signed` | `sent` | `acknowledged` | `dispensed` | `cancelled`), signed_by, signed_at, sent_at, sent_method (`fax` | `secure_email` | `portal`), sfax_message_id, lot_ids (jsonb — populated on dispense), rationale, dose_change_reason.
- `medication_order_packet` — id, order_id, pdf_s3_key, generated_at, transmission_log (jsonb).

### Inventory
- `inventory_product` — id, clinic_id, name, formulation, concentration, manufacturer_or_pharmacy_id, sku, default_storage_notes, low_stock_threshold, retired_at.
- `inventory_lot` — id, clinic_id, product_id, lot_number, expiration_date, received_at, received_quantity, current_quantity, location, source_order_id (nullable), notes.
- `inventory_movement` — id, clinic_id, lot_id, kind (`receive` | `dispense` | `waste` | `transfer` | `adjust`), quantity_delta, patient_id (nullable, set on dispense), order_id (nullable), actor_user_id, occurred_at, reason.

### Pharmacy
- `pharmacy` — id, clinic_id (nullable for shared directory), name, type (`503a` | `503b` | `retail`), address, phone, fax, secure_email, accepted_order_formats (jsonb), api_capabilities (jsonb), is_verified, contact_notes, retired_at.

### Labs
- `lab_order` — id, clinic_id, patient_id, patient_protocol_id (nullable), tests (jsonb), ordered_by, ordered_at, status, expected_back_by, vendor (`manual` | future: `rupa` | `labcorp` etc.).
- `lab_result` — id, clinic_id, patient_id, lab_order_id (nullable), collected_at, received_at, document_s3_key (nullable), structured_results (jsonb — array of {marker, value, unit, ref_low, ref_high, flag}), reviewed_by, reviewed_at, notes.

### Refill workflow
- `refill_request` — id, clinic_id, patient_id, patient_protocol_id, requested_at, requested_via (`portal` | `phone` | `staff`), status (`pending` | `info_needed` | `approved` | `denied` | `fulfilled`), gate_results (jsonb — snapshot of each gate at decision time), reviewed_by, reviewed_at, decision_reason, resulting_order_id.

### Scheduling
- `appointment_type` — id, clinic_id, name, default_duration_minutes, color, requires_room, requires_provider, default_protocol_template_id (nullable), online_bookable.
- `resource` — id, clinic_id, kind (`provider_user_id` | `room` | `equipment`), label.
- `appointment` — id, clinic_id, patient_id (nullable for blocks), appointment_type_id, start_at, end_at, status (`scheduled` | `confirmed` | `arrived` | `completed` | `no_show` | `cancelled`), provider_user_id, room_id (nullable), notes, created_by, reminders_sent (jsonb).

### Patient portal & engagement
- `intake_form_template` — id, clinic_id, name, version, schema (jsonb — fields and validation), retired_at.
- `intake_submission` — id, clinic_id, patient_id, template_id, template_version, answers (jsonb), submitted_at, reviewed_by, reviewed_at.
- `message_thread` — id, clinic_id, patient_id, subject, last_message_at, status.
- `message` — id, clinic_id, thread_id, sender_kind (`patient` | `staff`), sender_user_id (nullable for patient), body, attachments (jsonb), sent_at, read_at_by_recipient.
- `injection_log` — id, clinic_id, patient_id, patient_protocol_id, occurred_at, dose, site, lot_id (nullable, encouraged), side_effects (jsonb), notes, source (`portal` | `staff`).
- `side_effect_check_in` — id, clinic_id, patient_id, patient_protocol_id, submitted_at, responses (jsonb), severity_score, flagged_for_review.
- `body_comp_measurement` — id, clinic_id, patient_id, measured_at, weight_kg, height_cm (denormalized for BMI), waist_cm (nullable), additional (jsonb), source.

### Billing
- `program` — id, clinic_id, name, description, stripe_product_id, base_price_cents, cadence (`one_time` | `monthly` | `quarterly` | `annual`).
- `patient_subscription` — id, clinic_id, patient_id, program_id, stripe_subscription_id, status, current_period_end, cancellation_at, pause_collection_until.
- `invoice` — id, clinic_id, patient_id, stripe_invoice_id, amount_cents, status, due_at, paid_at, line_items (jsonb — generic descriptions only, no PHI).
- `payment_method` — id, clinic_id, patient_id, stripe_payment_method_id, brand, last4, default, added_at.

### Audit
- `audit_event` — see §2. Append-only, retained 6 years.

### Outbox & jobs
- `outbox_message` — id, clinic_id, kind (`sms` | `email` | `fax_send` | `fax_inbound`), payload (jsonb), state, attempts, next_attempt_at, external_id, sent_at, error.

---

## 4. The Four Workflows — Feature Inventory

### Workflow 1 — Run Protocols
Maps to: Protocol Cockpit, charting, protocol engine, consents, provider sign-off.

**Cockpit screen** (`/cockpit`) — the homepage. Default view: all active patients. Columns: patient, current protocol, next dose/refill date, labs status, last side-effect check-in, payment status, inventory/lot for next dose, blocker (computed). Filters: my patients / all, protocol category, blocker type, search. One-click drill into patient chart.

**Patient chart** (`/patients/[id]`) — left sidebar: demographics, medical history, allergies (high-contrast banner if any), assigned providers, current protocols. Tabs: Overview / Notes / Protocols / Orders / Labs / Consents / Messages / Documents / Billing.

**Charting** (`/patients/[id]/notes/new`) — opens a chart note from a template. SOAP template with structured fields + free text. Auto-populates current vitals, active protocols, latest labs. Save draft / sign and lock. Locked notes get addenda, never edits.

**Protocol templates** (`/settings/protocols`) — owners and providers manage templates. Editor for: eligibility rules (age, sex, lab thresholds, contraindications), required intake questions, required labs, default dosing, titration rules, follow-up cadence, refill-gate rules, monitoring questions, attached consents. Versioning: editing a template publishes a new version; existing patient protocols stay on their version unless migrated explicitly.

**Starting a protocol on a patient** (`/patients/[id]/protocols/new`) — wizard: pick template → eligibility check (warn if fails, require attestation to override) → set start date and any overrides → attach consents (e-sign flow) → confirm pharmacy → provider sign-off → first order generated.

**Consent flow** — server renders consent doc with patient data merged in → patient signs on portal or in-clinic on tablet (drawn signature) → signed PDF stored to S3 → audit event written → consent shown in chart as "current" with version.

### Workflow 2 — Control Meds
Maps to: medication orders, pharmacy packets, fax send, inventory, lot traceability.

**Order creation** (`/patients/[id]/orders/new`) — from a protocol or standalone. Fields: peptide, concentration, dose, route, frequency, cycle, taper, quantity, refills, pharmacy, rationale, dose-change reason (required if dose differs from previous). Draft → provider sign → ready to send.

**Pharmacy packet generation** — on sign, generate a structured PDF packet (provider info, patient info, full Rx details, lot expectations, consent reference). Server-side React PDF rendering (`@react-pdf/renderer`). Stored to S3.

**Fax send via Sfax** — Inngest job: `pharmacy.send_packet` — uploads PDF to Sfax, sends to pharmacy fax number, polls for status (queued → sent → delivered → failed), updates `medication_order.status`, retries up to 3× on failure with exponential backoff, alerts staff on terminal failure.

**Order status tracking** — receipt of acknowledgment (manual entry by staff initially; later via inbound fax parsing or pharmacy webhook). On dispense, staff enters lot number(s) and quantity — this writes `inventory_movement` rows linking lot → patient → order.

**Inventory views** (`/inventory`) — list of products with on-hand quantity (sum of `inventory_lot.current_quantity`), low-stock badges, expiring-soon badges (≤60 days), value (cost × quantity if cost is tracked).

**Lot detail** (`/inventory/lots/[id]`) — full traceability: receive event, all dispense events with patient links, current quantity, expiration. Lot recall view: filter all patients who received a lot.

**Pharmacy directory** (`/settings/pharmacies`) — clinic-scoped + system-shared pharmacies. Fields per §3 schema. Verification flag set after a successful fax round-trip.

### Workflow 3 — Keep Patients Moving
Maps to: patient portal, refill gates, side-effect check-ins, labs, payments, messaging.

**Patient portal (PWA)** — separate app shell at `/portal` (same Next.js app, different layout and auth flow). Login via magic link or password (WorkOS user-management; patients are users with `patient` role on a `patient_membership` join, distinct from `clinic_membership`).

Portal screens:
- Home — next appointment, current protocol, next dose, action items (forms to complete, payments due, refill needed).
- My protocol — current dose, schedule, injection log, request refill button.
- Forms — intake forms and consents (pending and history).
- Messages — secure thread with clinic staff.
- Labs — view results received and uploaded.
- Billing — invoices, payment methods, active subscriptions, pay button.
- Side-effect check-in — recurring scheduled survey (cadence from protocol template). Severe responses (e.g., "swelling," "chest pain") flag for staff review automatically.
- Documents — chart access requests, consent history.

**Refill request → refill queue** — patient taps "request refill" → server evaluates `refill_gate_rules` from protocol template against current state:
- Required labs current? (within window)
- Required follow-up visit completed? (within window)
- Required side-effect check-in submitted recently?
- Payment status current?
- Inventory available (or pharmacy order will be needed)?
- Patient flagged for review?

Result: a `refill_request` with `gate_results` snapshot and status. If any gate fails, status = `info_needed` and patient is told what's missing; if all gates pass, status = `pending` and provider sees it in queue.

**Refill queue** (`/queue/refills`) — provider sees all pending requests grouped by patient, with gate results visible. One-click approve → generates a new `medication_order` → kicks off pharmacy packet flow. Deny → records reason → notifies patient.

**Lab management** — manual upload (`/patients/[id]/labs/upload`) accepts PDF; staff transcribes key markers into structured form (or skips structured entry, accepting unstructured for now). Structured results plot on a trend chart on the patient overview. "Labs due" computed per active protocol; aggregated to Cockpit and Owner Dashboard.

**Messaging** — threaded secure messages, attachments, read receipts. SMS/email notifies recipient with PHI-minimized text only.

**Body composition** — patient can log weight from portal; staff can record full vitals from clinic. Time-series chart on patient overview.

**Payments / billing** — Stripe Customer per patient. Programs sold as Stripe Products + Prices. Subscriptions for memberships. Invoices for one-off. Payment links via Stripe Payment Links API. Text-to-pay = SMS containing a payment link.

### Workflow 4 — See the Business
Maps to: Owner Dashboard.

**Owner Dashboard** (`/dashboard`) — visible to `owner` and `provider` (provider sees a subset). Cards (thin v1):
- Active patients on a protocol (current count, vs last month).
- Refills due this week (count, click → refill queue filtered).
- Labs overdue (count, click → list).
- Expiring inventory (next 60 days, value at risk).
- Low stock products.
- MRR (sum of active subscriptions, computed from Stripe).
- Programs sold this month.
- Churn risk (active patients with no portal activity 30+ days and no upcoming appointment).
- Consult → start conversion (intake submissions → protocol started in last 90 days).

V2 deepening: revenue by protocol, provider productivity, no-show rate, refill approval latency, average days from intake to first dose.

---

## 5. Page / Route Inventory (MVP)

### Authenticated app (`/app/(authed)/`)
- `/` → redirects to `/cockpit`
- `/cockpit`
- `/patients` (list)
- `/patients/new`
- `/patients/[id]` (overview, with sub-tabs as routes below)
- `/patients/[id]/notes`, `/patients/[id]/notes/new`, `/patients/[id]/notes/[noteId]`
- `/patients/[id]/protocols`, `/patients/[id]/protocols/new`, `/patients/[id]/protocols/[ppId]`
- `/patients/[id]/orders`, `/patients/[id]/orders/new`, `/patients/[id]/orders/[orderId]`
- `/patients/[id]/labs`, `/patients/[id]/labs/upload`
- `/patients/[id]/consents`
- `/patients/[id]/messages`
- `/patients/[id]/documents`
- `/patients/[id]/billing`
- `/queue/refills`
- `/queue/messages`
- `/queue/side-effects`
- `/schedule` (day view, week view)
- `/schedule/new`
- `/inventory` (products list)
- `/inventory/products/[id]`
- `/inventory/lots/[id]`
- `/inventory/receive` (receive shipment wizard)
- `/dashboard` (owner)
- `/settings/clinic`
- `/settings/users` (membership management)
- `/settings/protocols` (list + editor)
- `/settings/consents` (list + editor)
- `/settings/intake-forms` (list + editor)
- `/settings/appointment-types`
- `/settings/pharmacies`
- `/settings/programs` (Stripe products)
- `/settings/billing` (clinic's Stripe Connect status, payout settings)
- `/admin/audit` (clinic-scoped audit log viewer)

### Patient portal (`/app/(portal)/`)
- `/portal` (home)
- `/portal/protocol`
- `/portal/refill` (request flow)
- `/portal/forms` (pending + history)
- `/portal/forms/[id]` (fill / sign)
- `/portal/messages`
- `/portal/labs`
- `/portal/billing` (invoices + pay)
- `/portal/check-in` (side-effect surveys)
- `/portal/documents`
- `/portal/account`

### Public + auth shells (`/app/(public)/`)
- `/` (marketing page — minimal, link to login)
- `/login` → WorkOS hosted
- `/login/portal` → patient portal login (magic link)
- `/onboarding` (new clinic owner setup wizard, post-signup)

### API
All under `/api/trpc/[trpc]/route.ts`. tRPC routers (see §6).

Webhook routes:
- `/api/webhooks/stripe`
- `/api/webhooks/workos`
- `/api/webhooks/sfax` (status callbacks)
- `/api/webhooks/inngest` (job invocations)

---

## 6. tRPC API Surface (router tree)

`packages/api/src/router/` — organized by domain. Each procedure goes through `clinicScopedProcedure` middleware that resolves `clinic_id` from session, sets RLS, and (where applicable) checks role.

```
appRouter
├── auth (login state, switch clinic)
├── patients (list, get, create, update, search, assign, archive)
├── chart
│   ├── notes (list, get, create, sign, addendum)
│   ├── medicalHistory (get, update)
│   ├── consents (templates: list/get/create/update; signatures: list/sign)
│   └── documents (upload, list, signedUrl)
├── protocols
│   ├── templates (list, get, create, publishVersion, retire)
│   ├── patientProtocols (start, get, list, pause, resume, end, adjustDose)
│   └── events (list)
├── orders
│   ├── medicationOrders (draft, get, list, sign, send, cancel, recordDispense)
│   └── packets (regenerate)
├── refills (request, list, evaluateGates, approve, deny, fulfill)
├── labs
│   ├── orders (create, list, get)
│   ├── results (upload, structuredEntry, list, get, review)
│   └── trends (forPatient)
├── inventory
│   ├── products (list, create, update, retire)
│   ├── lots (receive, list, get, adjust, recall)
│   └── movements (list)
├── pharmacies (list, get, create, update, verify)
├── scheduling
│   ├── appointmentTypes (list, create, update)
│   ├── resources (list, create)
│   └── appointments (list, get, create, update, cancel, checkIn, noShow, complete)
├── messages (threads: list, create, get; messages: send, markRead)
├── checkIns (sideEffect: send, submit, list; bodyComp: log, list, trend)
├── billing
│   ├── programs (list, create, update, archive)
│   ├── subscriptions (list, create, cancel, pauseCollection)
│   ├── invoices (list, get, create, void, sendPaymentLink)
│   └── paymentMethods (list, addSetupIntent)
├── intake
│   ├── templates (list, create, update)
│   ├── submissions (list, get, sendToPatient, review)
│   └── forPatient (list, submit)
├── dashboard (ownerSummary, providerSummary)
├── portal (patient-facing — separate procedure middleware that resolves patient identity, not staff)
│   ├── me, protocol, requestRefill, forms, messages, labs, invoices, checkIn, documents, account
├── settings (clinic, users, integrations)
├── audit (list — clinic-scoped)
└── exports (patientChart, clinicData)
```

---

## 7. External Integrations

### WorkOS
- **Organizations** map to `clinic`. New clinic signup creates an Organization + admin User; user becomes `owner` of the clinic.
- **User Management** for staff. Patients live in a separate WorkOS Directory of users (or, simpler, in our own `patient_auth` table with email/phone + magic-link login — TBD; see Open Questions). Recommend keeping patient auth separate from staff auth to avoid cross-contamination of org membership.
- **MFA** enforced for `owner`/`provider` via WorkOS policy.
- **SSO/SAML** unlocked per Organization on demand (for multi-location clinics that already have IdP).
- **Webhooks**: `dsync.*`, `user.created`, etc. — handler at `/api/webhooks/workos`.

### Stripe
- One Stripe Customer per patient (`patient.stripe_customer_id`).
- `Program` rows correspond to Stripe Products with one Price each.
- Stripe Connect (Standard accounts) so clinics receive funds directly; platform fee on top. Connect onboarding flow at `/settings/billing`.
- Webhooks: `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, `setup_intent.succeeded`, `payment_method.attached` — handled in `/api/webhooks/stripe`, signature-verified.
- **PHI rule:** invoice line items use program names ("Wellness Program — Tier B"), never peptide names or diagnoses.

### Sfax
- Outbound packets via Sfax REST API. Sandbox account for dev/staging, prod account for prod.
- Status webhooks at `/api/webhooks/sfax` — updates `medication_order.status` and `outbox_message.state`.
- Inbound fax inbox (acknowledgments, refill confirmations from pharmacies) — viewable in `/queue/messages` and manually associable to an order. Auto-association by phone number / cover-sheet metadata is V1.

### AWS SES
- Transactional emails (portal magic links, payment receipts, "you have a message" notifications, appointment reminders).
- Configured set per environment; bounce/complaint handling via SNS → Inngest.
- Suppression list respected.

### Twilio Programmable Messaging
- Appointment reminders, "new message in your portal," refill status changes.
- Per-clinic phone numbers (toll-free, A2P 10DLC registered for each clinic — this is a real onboarding step, ~2-4 weeks lead time).
- Inbound replies → if patient replies, surfaces in clinic's messages queue with a banner ("patient replied via SMS").

### Inngest
- Functions: `pharmacy.send_packet`, `pharmacy.poll_status`, `appointments.send_reminders`, `protocols.evaluate_refill_gates_nightly`, `labs.mark_overdue`, `inventory.expiration_warnings`, `billing.handle_failed_payment`, `exports.generate_patient_chart`, `audit.archive_old_events`.
- Schedule + retries + observability provided by Inngest. Worker runs alongside the Next.js app.

### Sentry / PostHog
- Sentry: source maps uploaded on deploy, PHI scrubber config, alert rules to PagerDuty/email for prod errors.
- PostHog: feature flags for gradual rollout (e.g., enable "auto-fax retry" only for selected clinics); session replay disabled in prod for PHI protection.

---

## 8. 16-Week Milestone Breakdown (3-engineer team)

**Team allocation:**
- **Eng-1 (lead, full-stack):** infra, auth, multi-tenancy, data model, security, audit, integrations.
- **Eng-2 (frontend-leaning):** Cockpit, chart, portal, dashboard, design system.
- **Eng-3 (full-stack):** orders, pharmacy, inventory, billing, refill flow, scheduling.

Founder: product, pilot recruitment, compliance work (BAAs, policies, risk analysis), design review.

### Phase 1 — Foundation (Weeks 1–2)
**Goal:** all infrastructure, tenancy, auth, and security primitives in place before any feature code.

- **Eng-1:**
  - Repo scaffold (Turborepo, Next.js, tRPC, Drizzle, Zod, Tailwind, shadcn/ui).
  - AWS account setup, BAA signed, VPC + RDS + ECS + S3 + KMS + CloudFront provisioned via Terraform.
  - WorkOS Organizations + User Management integrated. Login/logout/session middleware.
  - `clinic`, `user`, `clinic_membership`, `audit_event` schemas + RLS policies + triggers.
  - tRPC `clinicScopedProcedure` middleware (RLS connection setup + audit write).
  - CI/CD: GitHub Actions → ECR → ECS, with required checks.
- **Eng-2:**
  - Design system: shadcn/ui setup, color tokens, typography, layout primitives, navigation shell.
  - Empty authed-app shell + portal shell with route groups.
  - Login UX and onboarding wizard (new clinic).
- **Eng-3:**
  - Local dev environment (Docker Compose, seed scripts).
  - Stripe Connect onboarding flow stub.
  - Inngest dev server + first job stub.

**Exit criteria:** Two clinics in dev DB are fully isolated. Adding a row in one clinic is invisible to a user logged into the other (verified by Playwright test). Audit log captures login + logout + patient creation. CI runs typecheck/tests/migration dry-run on every PR.

### Phase 2 — Clinical core (Weeks 3–5)
**Goal:** Cockpit, charting, consents, protocol engine — the heart of the product.

- **Eng-1:**
  - Patient schema + CRUD + assignment.
  - `medical_history`, `chart_note`, `consent_template`, `consent_signature` schemas + procedures.
  - Chart note signing flow (locked notes, addenda, signature image on file).
- **Eng-2:**
  - Cockpit page with mock data first, then live queries. Filters, search, blocker computation.
  - Patient list and patient overview pages (left sidebar, tabs).
  - Charting editor (structured SOAP + free text) using TipTap or similar.
  - Consent rendering and e-sign component (signature pad).
- **Eng-3:**
  - `protocol_template` + `patient_protocol` + `protocol_event` schemas.
  - Protocol template editor UI.
  - Start-protocol wizard.
  - Eligibility evaluator (pure-function rule engine over `eligibility_rules` jsonb).

**Exit criteria:** A provider can create a patient, write a signed chart note, configure a protocol template, attach consents, start a patient on a protocol (with eligibility check + consent flow), and see them on the Cockpit.

### Phase 3 — The wedge (Weeks 6–8)
**Goal:** orders, pharmacy packets, inventory, lot tracking, refill gate. This is where the product earns its differentiation.

- **Eng-1:**
  - `medication_order`, `medication_order_packet`, `pharmacy` schemas.
  - PDF packet generation via `@react-pdf/renderer`.
  - Sfax integration (send + webhook handler + status polling job).
  - Order signing flow (re-auth check; PHI audit event).
- **Eng-3:**
  - `inventory_product`, `inventory_lot`, `inventory_movement` schemas.
  - Inventory views (products, lots, receive shipment, lot recall).
  - `refill_request` schema + gate evaluator service.
  - Refill request creation from portal stub.
  - Refill queue page with approve/deny actions.
- **Eng-2:**
  - Order draft/sign/send UI.
  - Inventory UIs (products list, lot detail, recall view).
  - Refill queue UI with gate visualization (✓/✗ per gate).
  - Wire Cockpit "blocker" computation to real refill/lab/payment/inventory state.

**Exit criteria:** Provider signs an order → packet PDF generated → fax sent to a test pharmacy (sandbox) → status webhook updates the order. Staff records a dispense → lot quantity decrements → patient-to-lot linkage visible in chart. A patient on a protocol with overdue labs has the cockpit row flagged red.

### Phase 4 — Patient loop (Weeks 9–11)
**Goal:** patient portal, side-effect check-ins, cash-pay billing — closes patient ↔ revenue loop.

- **Eng-1:**
  - Patient auth (magic-link via SES; separate from staff WorkOS auth).
  - Intake form template + submission schemas + form-builder skeleton.
  - Side-effect check-in scheduling (Inngest cron per protocol cadence).
  - Messaging schemas (threads, messages).
- **Eng-2:**
  - Patient portal pages: home, my protocol, forms, messages, labs, billing, check-in.
  - Form rendering engine (JSON schema → form).
  - Injection log entry.
  - Body composition chart.
- **Eng-3:**
  - Stripe Connect production flow (per-clinic onboarding).
  - `program`, `patient_subscription`, `invoice`, `payment_method` schemas + procedures.
  - Stripe webhook handler.
  - Payment link generation + text-to-pay (SMS via Twilio with PHI-safe body).
  - Refill-gate payment check wired live.

**Exit criteria:** Patient logs into portal, completes intake, signs consent, requests refill, fills out side-effect check-in, pays an invoice via text-to-pay link. Provider sees all of it in the chart and refill queue.

### Phase 5 — Pharmacy depth + scheduling (Weeks 12–13)
**Goal:** harden pharmacy workflow, add basic scheduling and reminders, body comp.

- **Eng-1:**
  - Inbound fax handling (status acknowledgments, refill confirmations) — manual association UI for now.
  - Lab schema + manual upload + structured-entry flow + trend chart.
  - Lab-overdue detection job (writes to a virtual "labs due" queue used by Cockpit and Dashboard).
- **Eng-3:**
  - Pharmacy directory UI (with verification flag).
  - Scheduling: appointment types, resources, calendar (week and day views), online booking link.
  - Twilio A2P registration helper, SMS/email reminders (Inngest job).
- **Eng-2:**
  - Scheduling UIs.
  - Lab views (list, trend, upload).
  - Polish pass: empty states, loading skeletons, error boundaries.

**Exit criteria:** Clinic can schedule a patient for an injection visit, send a reminder, see the appointment on the day's roster. Labs can be uploaded and trended. Pharmacy fax acknowledgments can be associated with the right order.

### Phase 6 — Dashboard + hardening + pilot prep (Weeks 14–16)
**Goal:** Owner Dashboard, security/compliance hardening, pilot onboarding readiness.

- **Eng-1:**
  - Owner Dashboard backend (aggregation queries, materialized views where useful for refills due / labs overdue / MRR).
  - Patient chart export (full PDF + JSON) Inngest job + UI trigger.
  - Audit log explorer for owners.
  - Security review: every PHI route reviewed for RLS coverage, audit logging, re-auth requirements.
  - Backup restore drill (RPO/RTO documented).
- **Eng-2:**
  - Owner Dashboard cards + filters.
  - Settings polish: users, protocols, consents, intake forms, appointment types, pharmacies, programs, billing.
  - End-to-end Playwright suite covering each of the four workflows.
- **Eng-3:**
  - Pilot onboarding playbook + sample data import (CSV patient import).
  - Stripe live mode cutover.
  - Sfax production account + first real pharmacy round-trip with pilot clinic.
  - Twilio A2P 10DLC production registration.
- **Founder:**
  - All BAAs signed (AWS, WorkOS, Stripe, Sfax, Twilio, AWS SES, Sentry, PostHog, Inngest).
  - Written HIPAA policies (with compliance consultant) and risk analysis.
  - Pilot clinic kickoff, staff training session.

**Exit criteria:** Pilot clinic onboarded, BAAs in place, real patients enrolled, Cockpit in daily use, first refill processed end-to-end, first MRR collected.

---

## 9. Compliance & Operations Roadmap

### Pre-pilot (must be done before any real PHI lands)
- BAAs signed with: AWS, WorkOS, Stripe, Sfax, Twilio, Sentry, PostHog, Inngest.
- HIPAA Security Risk Analysis completed (compliance consultant, ~$3-8k).
- Written policies: access control, encryption, incident response, breach notification, device management, workforce training, business associate management, audit log review, backup & recovery, secure disposal. (Consultant package, ~$2-5k.)
- Workforce training completed (everyone with PHI access).
- Production access controls: prod DB and S3 access via just-in-time IAM with break-glass logging.
- Data classification policy: PHI fields tagged in code (Drizzle column metadata).
- Penetration test (lightweight, by a third party — ~$5-10k).

### Quarter 2 (months 4-6 post-pilot)
- Vanta or Drata implementation; begin SOC 2 Type I evidence collection.
- Quarterly access review (who has what role, on what clinic).
- Quarterly key rotation drill.
- First full backup-restore drill in staging.

### Quarter 3-4
- SOC 2 Type I report.
- SOC 2 Type II observation period begins.
- HITRUST consideration (deferred unless a large clinic requires it).

### Ongoing
- Annual risk analysis update.
- Annual workforce training.
- Quarterly access review.
- Monthly audit log spot-checks for anomalies.
- Vendor BAA renewal calendar.

---

## 10. Out of Scope (deferred to V1+)

- **Embedded e-Rx (DoseSpot or RXNT)** — add once a pilot confirms it blocks a sale.
- **EPCS for controlled substances** — not needed for peptides; revisit if scope expands.
- **Insurance billing / claims** — cash-pay only.
- **Photo suite (RxPhoto-style)** — basic body comp only; photos in V1, no lighting/ghosting/background-removal.
- **Real lab integrations** (Rupa, Labcorp, Quest) — manual upload only in MVP.
- **Compounding pharmacy API integrations** — workflow first (fax + structured packet); API for highest-volume pharmacy partner in V1.
- **AI marketing / email campaigns** — Klaviyo integration in V1 if needed.
- **Telehealth video** — Doxy.me or Daily.co embed in V1.
- **Native mobile apps** — PWA only.
- **Advanced reporting / custom report builder.**
- **Multi-location enterprise permissions** (groups, regions) — basic clinic-membership is enough for MVP.
- **Wholesale / GPO integrations.**
- **CRM / lead funnel beyond basic intake.**
- **Inventory cost accounting / margin analysis.**
- **HL7 / FHIR interoperability.**

---

## 11. Verification & Pilot Readiness Criteria

### Engineering verification
- All Playwright workflows pass: clinic-signup → patient-creation → protocol-start → consent-sign → order-sign → packet-fax-send → dispense-record → patient-portal-refill-request → refill-approval → invoice-pay → cockpit-shows-cleared.
- Tenant isolation test: User A in Clinic A cannot read, list, mutate, or otherwise reference any data in Clinic B, verified at API level and DB level (RLS unit tests).
- Audit log test: every PHI-touching procedure produces an audit event with correct actor, action, entity.
- Backup-restore drill: full DB restore to staging from a 24h-old snapshot succeeds in <30 minutes.
- PHI scrubbing test: synthetic PHI in error path is not present in Sentry or PostHog events.
- Re-auth gate test: signing an order, exporting a chart, or changing payment requires fresh authentication.

### Pilot readiness criteria
- BAAs on file for every vendor.
- Risk analysis and policies signed off by compliance consultant.
- Pilot clinic staff trained.
- Twilio A2P 10DLC registered for pilot clinic phone number.
- Sfax production account with verified pharmacy partner fax numbers.
- Stripe Connect onboarded for pilot clinic; first $1 test transaction succeeded.
- Pager / on-call rotation set up; runbook for top 10 incidents written.
- Pilot success metrics defined: daily Cockpit active use, ≥1 refill processed per week, ≥1 new patient enrolled per week, zero PHI incidents in first 60 days.

---

## 12. Open Questions / Decisions Deferred

1. **Patient auth identity model** — WorkOS Directory vs. own `patient_auth` table. Recommendation: own table with magic-link via SES (simpler, cheaper, separates staff IdP from patient IdP). Confirm before week 9.
2. **Multi-location clinics** — MVP treats each location as a separate `clinic`. Multi-location chains may want a parent org. Decision deferred to V1.
3. **Provider scheduling sophistication** — MVP ships with basic calendar. If pilot clinic requires online booking with deposit-required flows, slot rules, or rooms-with-buffers, we may need to integrate Cal.com instead of building further.
4. **Lab integration partner choice** — Rupa vs Labcorp/Quest direct. Defer to V1 procurement.
5. **e-Rx vendor pick** — DoseSpot vs RXNT vs Treat. Run procurement in parallel during Phase 4-5 so we're ready to integrate when MVP-A insufficiency is proven.
6. **Pharmacy partner integrations** — which 503A partner gets the first real API integration in V1 depends on pilot clinic's actual order volume.
7. **PostHog session replay** — currently off due to PHI risk. Consider enabling for portal-only with strict masking in V2.
8. **Mobile patient app vs PWA** — PWA in MVP; revisit in V1 if patient activation suffers.

---

## 13. Errata & Codex Review Fixes (applied)

These corrections were applied after an adversarial review of v1 of this plan. Listed here so future readers know why these decisions are as they are.

1. **Stripe is not a BAA vendor** — they operate under HIPAA's payment-processor carve-out. Plan now treats Stripe as a no-PHI surface; verify restricted-business approval before live mode.
2. **Inngest event payloads must be PHI-free** — pass IDs only; re-hydrate inside functions under RLS context.
3. **RLS context requires transaction-scoped `SET LOCAL`** — `clinicScopedProcedure` middleware enforces a single Drizzle transaction per procedure; raw `db` is removed from `ctx` inside routers.
4. **Log retention is split by stream** — audit (6yr), CloudTrail (1yr active + 3yr archive), app logs (30d PHI-free).
5. **S3 Object Lock (compliance mode) replaces MFA Delete** for immutable archives. Versioning remains on live PHI buckets.
6. **PostHog + Sentry are hardened to opt-in capture** — session replay, autocapture, request bodies, query strings, DOM text all disabled by default. PHI scrubber in `beforeSend`.
7. **Patient auth identity is a separate schema** — `patient_auth` + `patient_membership` (added to §3). Magic-link via SES. Decision in §12.1 confirmed.
8. **System rows use a constant `SYSTEM_CLINIC_ID`, not `NULL` `clinic_id`** — explicit RLS, fail-closed semantics.
9. **Clinical records are immutable** — chart notes locked + addenda, orders status-transitioned + cancellable, consents retired not deleted, inventory movements offset not edited. `deleted_at` removed from clinical tables.

---

## Critical files to be created (high-level)

- `apps/web/` — Next.js app.
- `apps/web/app/(authed)/` — staff-app routes (per §5).
- `apps/web/app/(portal)/` — patient-portal routes.
- `apps/web/app/api/trpc/[trpc]/route.ts` — tRPC adapter.
- `apps/web/app/api/webhooks/{stripe,workos,sfax,inngest}/route.ts` — webhook handlers.
- `packages/db/schema/` — Drizzle schemas (one file per domain, per §3).
- `packages/db/migrations/` — auto-generated by drizzle-kit.
- `packages/db/rls/` — SQL files with RLS policies (run after migrations).
- `packages/api/src/router/` — tRPC routers (per §6).
- `packages/api/src/middleware/{clinicScoped,requireRole,audit,reauth}.ts`.
- `packages/api/src/services/{protocols,refillGates,pharmacy,billing,exports,audit}/`.
- `packages/api/src/integrations/{workos,stripe,sfax,twilio,ses,inngest}/`.
- `packages/ui/` — shared shadcn components, design tokens, layout primitives.
- `packages/config/` — shared eslint/tsconfig/tailwind config.
- `infra/terraform/` — VPC, ECS, RDS, S3, KMS, CloudFront, Secrets Manager.
- `infra/runbooks/` — incident response, backup restore, BAA list, on-call playbook.
