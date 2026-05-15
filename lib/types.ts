// Domain types for the prototype — close to the production data model but trimmed
// for what the UI needs to demonstrate.

export type Role = "owner" | "provider" | "medical_assistant" | "front_desk" | "billing";

export type Sex = "female" | "male" | "other";

export type ProtocolCategory = "weight_loss" | "longevity" | "recovery" | "hormone" | "energy";

export type ProtocolStatus = "active" | "paused" | "discontinued" | "completed";

export type OrderStatus =
  | "draft"
  | "pending_signature"
  | "signed"
  | "sent"
  | "acknowledged"
  | "dispensed"
  | "cancelled";

export type RefillStatus = "pending" | "info_needed" | "approved" | "denied" | "fulfilled";

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "arrived"
  | "completed"
  | "no_show"
  | "cancelled";

export type InvoiceStatus = "draft" | "open" | "paid" | "overdue" | "void";

export type Blocker =
  | "labs_overdue"
  | "payment_due"
  | "follow_up_due"
  | "side_effect_flag"
  | "inventory_low"
  | "consent_expired"
  | "none";

export type PharmacyType = "503a" | "503b" | "retail";

export interface Clinic {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  timezone: string;
  brandColor: string;
}

export interface User {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: Role;
  title: string;
  avatarColor: string;
  npi?: string;
  licenseStates?: string[];
  mfaEnrolled: boolean;
  lastLogin: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  type: PharmacyType;
  city: string;
  state: string;
  fax: string;
  phone: string;
  isVerified: boolean;
  acceptedFormats: string[];
  lastOrderAt?: string;
}

export interface ProtocolTemplate {
  id: string;
  name: string;
  shortName: string;
  category: ProtocolCategory;
  version: number;
  description: string;
  defaultDose: string;
  defaultRoute: string;
  defaultFrequency: string;
  cycleLengthDays: number;
  followUpCadenceDays: number;
  requiredLabs: string[];
  requiredIntakeQuestions: number;
  contraindications: string[];
  monitoringQuestions: string[];
  consentTemplateIds: string[];
  pharmacyId: string;
  patientCount: number;
  isSystemTemplate?: boolean;
}

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  dob: string; // ISO
  age: number;
  sex: Sex;
  pronouns: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  source: string;
  status: "active" | "inactive" | "archived";
  startedAt: string;
  primaryProviderId: string;
  assignedProviderIds: string[];
  allergies: string[];
  conditions: string[];
  currentMedications: string[];
  avatarColor: string;
}

export interface PatientProtocol {
  id: string;
  patientId: string;
  templateId: string;
  status: ProtocolStatus;
  startedAt: string;
  endedAt?: string;
  currentDose: string;
  cycleWeek: number;
  totalWeeks: number;
  nextDoseAt: string;
  nextRefillAt: string;
  lastLabAt?: string;
  nextLabDueAt?: string;
  lastFollowUpAt?: string;
  nextFollowUpAt: string;
  adherencePct: number;
  totalInjections: number;
  blockedBy?: Blocker;
  pharmacyId: string;
}

export interface MedicationOrder {
  id: string;
  patientId: string;
  patientProtocolId?: string;
  peptideName: string;
  concentration: string;
  dose: string;
  route: string;
  frequency: string;
  cycleLengthDays: number;
  quantity: string;
  refills: number;
  status: OrderStatus;
  pharmacyId: string;
  signedByUserId?: string;
  signedAt?: string;
  sentAt?: string;
  acknowledgedAt?: string;
  dispensedAt?: string;
  lotNumbers: string[];
  rationale: string;
  doseChangeReason?: string;
  createdAt: string;
}

export interface RefillRequest {
  id: string;
  patientId: string;
  patientProtocolId: string;
  requestedAt: string;
  requestedVia: "portal" | "phone" | "staff";
  status: RefillStatus;
  gates: {
    labsCurrent: { passed: boolean; detail: string };
    followUpCurrent: { passed: boolean; detail: string };
    sideEffectCheckIn: { passed: boolean; detail: string };
    paymentCurrent: { passed: boolean; detail: string };
    inventoryAvailable: { passed: boolean; detail: string };
    providerReview: { passed: boolean; detail: string };
  };
  reviewedByUserId?: string;
  reviewedAt?: string;
  decisionReason?: string;
}

export interface LabMarker {
  marker: string;
  value: number;
  unit: string;
  refLow?: number;
  refHigh?: number;
  flag?: "low" | "high" | "critical" | null;
}

export interface LabResult {
  id: string;
  patientId: string;
  panelName: string;
  collectedAt: string;
  receivedAt: string;
  results: LabMarker[];
  reviewedByUserId?: string;
  reviewedAt?: string;
}

export interface InventoryProduct {
  id: string;
  clinicId: string;
  name: string;
  formulation: string;
  concentration: string;
  pharmacyId: string;
  lowStockThreshold: number;
  currentQuantity: number;
  expiringWithin60Days: number;
}

export interface InventoryLot {
  id: string;
  productId: string;
  lotNumber: string;
  expirationDate: string;
  receivedAt: string;
  receivedQuantity: number;
  currentQuantity: number;
  location: string;
  sourceOrderId?: string;
  patientsServed: number;
}

export interface AppointmentType {
  id: string;
  name: string;
  durationMinutes: number;
  color: string;
  onlineBookable: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  appointmentTypeId: string;
  providerUserId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface MessageThread {
  id: string;
  patientId: string;
  subject: string;
  lastMessageAt: string;
  unread: boolean;
  status: "open" | "resolved";
  messages: {
    id: string;
    senderKind: "patient" | "staff";
    senderUserId?: string;
    body: string;
    sentAt: string;
  }[];
}

export interface SideEffectCheckIn {
  id: string;
  patientId: string;
  patientProtocolId: string;
  submittedAt: string;
  severity: "none" | "mild" | "moderate" | "severe";
  responses: { question: string; answer: string }[];
  flaggedForReview: boolean;
  reviewedByUserId?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  amount: number;
  status: InvoiceStatus;
  programName: string;
  issuedAt: string;
  paidAt?: string;
  dueAt: string;
}

export interface BodyComp {
  patientId: string;
  measuredAt: string;
  weightKg: number;
  bmi: number;
  waistCm?: number;
}

export interface AuditEvent {
  id: string;
  actorUserId: string;
  actorRole: Role;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, string>;
  ip: string;
  createdAt: string;
}

export interface ConsentTemplate {
  id: string;
  name: string;
  version: number;
  category: string;
  body: string;
  requiresWitness: boolean;
  signedCount: number;
}

export interface IntakeFormTemplate {
  id: string;
  name: string;
  version: number;
  fieldCount: number;
  responseCount: number;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  basePriceCents: number;
  cadence: "one_time" | "monthly" | "quarterly";
  activeSubscriptions: number;
  mrr: number;
}

// ─────────────────────────────────────────────────────────────
// AI-native pillars — Communications, AI, Marketing & Revenue
// (prototype types; mirror AI_NATIVE_TECH_SPEC.md §3)
// ─────────────────────────────────────────────────────────────

export type Channel =
  | "sms"
  | "voice"
  | "email"
  | "web_chat"
  | "instagram"
  | "facebook"
  | "lead_form";

export type ConsentState = "opted_in" | "opted_out" | "unknown";

export type ConversationStatus = "open" | "snoozed" | "closed";

export interface ConversationMessage {
  id: string;
  channel: Channel;
  direction: "inbound" | "outbound";
  senderKind: "patient" | "lead" | "staff" | "ai_agent";
  senderName: string;
  body: string;
  sentAt: string;
  attachments?: { name: string; kind: "image" | "pdf" }[];
  callId?: string; // when the message is a call-summary card
}

export interface Conversation {
  id: string;
  subject: string;
  primaryChannel: Channel;
  contactName: string;
  contactKind: "lead" | "patient";
  contactAvatarColor: string;
  patientId?: string;
  leadId?: string;
  assignedUserId?: string;
  status: ConversationStatus;
  unread: boolean;
  lastMessageAt: string;
  preview: string;
  messages: ConversationMessage[];
  consent: Record<"sms" | "email" | "voice", ConsentState>;
}

export interface ChannelAccount {
  id: string;
  kind: Channel;
  label: string;
  identifier: string;
  status: "connected" | "action_needed" | "not_connected";
  volume30d: number;
}

// ── AI ───────────────────────────────────────────────────────

export type CallDirection = "inbound" | "outbound";

export type CallDisposition =
  | "completed"
  | "missed"
  | "voicemail"
  | "transferred"
  | "failed";

export interface CallTranscriptSegment {
  speaker: "ai" | "caller" | "staff";
  text: string;
  atSecond: number;
  toolCall?: string;
}

export interface Call {
  id: string;
  direction: CallDirection;
  callerName: string;
  callerNumber: string;
  startedAt: string;
  durationSeconds: number;
  disposition: CallDisposition;
  handledBy: "ai_agent" | "staff";
  outcome: string;
  summary: string;
  transcript: CallTranscriptSegment[];
  leadId?: string;
  patientId?: string;
}

export type AiAgentKind =
  | "front_desk"
  | "scribe"
  | "inbox_copilot"
  | "lead_nurture";

export interface AiAgentTool {
  name: string;
  classification: "autonomous" | "requires_approval";
  enabled: boolean;
}

export interface AiAgent {
  id: string;
  kind: AiAgentKind;
  name: string;
  description: string;
  enabled: boolean;
  model: string;
  voice?: string;
  hours: string;
  escalationRule: string;
  faqCount: number;
  tools: AiAgentTool[];
  stats: { label: string; value: string }[];
}

export interface AiAction {
  id: string;
  agentId: string;
  agentName: string;
  tool: string;
  summary: string;
  status: "executed" | "queued_for_approval" | "rejected";
  at: string;
}

export type ApprovalKind =
  | "scribe_note"
  | "inventory_deduction"
  | "task_proposal"
  | "outbound_message"
  | "charge_proposal";

export interface ApprovalItem {
  id: string;
  kind: ApprovalKind;
  title: string;
  detail: string;
  patientName?: string;
  proposedByAgentName: string;
  createdAt: string;
  payload: { label: string; value: string }[];
}

export type ScribeStatus =
  | "recording"
  | "transcribing"
  | "draft_ready"
  | "signed";

export interface ScribeRecording {
  id: string;
  patientId: string;
  visitType: string;
  recordedAt: string;
  durationSeconds: number;
  status: ScribeStatus;
  providerUserId: string;
}

export interface ScribeDraft {
  recordingId: string;
  soap: {
    section: "Subjective" | "Objective" | "Assessment" | "Plan";
    body: string;
  }[];
  transcript: { speaker: string; text: string }[];
}

// ── Marketing & CRM ──────────────────────────────────────────

export type LeadSource =
  | "web_form"
  | "google"
  | "instagram"
  | "facebook"
  | "referral"
  | "call"
  | "walk_in";

export type LeadStage =
  | "new"
  | "contacted"
  | "consult_booked"
  | "consult_completed"
  | "won"
  | "lost";

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  source: LeadSource;
  stage: LeadStage;
  ownerUserId: string;
  treatmentInterest: string;
  estValueCents: number;
  lastTouchAt: string;
  createdAt: string;
  avatarColor: string;
  notes: { at: string; body: string; by: string }[];
}

export interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  segment: string;
  status: "draft" | "scheduled" | "sending" | "sent";
  audience: number;
  sent: number;
  delivered: number;
  replied: number;
  scheduledAt?: string;
  message: string;
}

export interface AutomationStep {
  kind: "trigger" | "wait" | "send" | "branch" | "create_task";
  label: string;
  detail: string;
}

export interface Automation {
  id: string;
  name: string;
  description: string;
  trigger: string;
  channel: Channel;
  enabled: boolean;
  isSystem: boolean;
  steps: AutomationStep[];
  stats: { enrolled: number; completed: number; conversionPct: number };
}

export interface Review {
  id: string;
  patientName: string;
  patientAvatarColor: string;
  platform: "google" | "facebook";
  rating: number;
  body: string;
  at: string;
  responded: boolean;
  suggestedResponse: string;
}

// ── Revenue & Operations ─────────────────────────────────────

export interface ServiceCatalogItem {
  id: string;
  name: string;
  category: string;
  durationMinutes: number;
  priceCents: number;
  requiresRoom: boolean;
  requiresGfe: boolean;
  linkedProtocol?: string;
}

export interface ClinicPackage {
  id: string;
  name: string;
  serviceName: string;
  creditCount: number;
  priceCents: number;
  expiryDays: number;
  activeBuyers: number;
}

export interface PatientPackage {
  id: string;
  patientId: string;
  packageName: string;
  creditsRemaining: number;
  creditsTotal: number;
  expiresAt: string;
}

export interface GiftCard {
  id: string;
  code: string;
  initialCents: number;
  balanceCents: number;
  purchaserName: string;
  issuedAt: string;
  status: "active" | "redeemed" | "expired";
}

export type TaskStatus = "open" | "in_progress" | "done";
export type TaskPriority = "low" | "normal" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string;
  assigneeUserId: string;
  dueAt: string;
  status: TaskStatus;
  priority: TaskPriority;
  linkedEntityType?: "patient" | "lead" | "order" | "conversation";
  linkedEntityLabel?: string;
  source: "human" | "ai_agent";
}

export type GfeStatus = "not_started" | "scheduled" | "completed" | "expired";

export interface GfeExam {
  id: string;
  patientId: string;
  status: GfeStatus;
  providerUserId?: string;
  completedAt?: string;
  expiresAt?: string;
  eligibleServices: string[];
}
