// Mock data — AI pillar (front desk calls, agents, approvals, scribe).
// Prototype only.

import type {
  AiAction,
  AiAgent,
  ApprovalItem,
  Call,
  ScribeDraft,
  ScribeRecording,
} from "./types";

// ── AI Front Desk — calls ────────────────────────────────────

export const calls: Call[] = [
  {
    id: "call_1",
    direction: "inbound",
    callerName: "Rachel Foster",
    callerNumber: "+1 (512) 555-0288",
    startedAt: "2026-05-12T09:38:00Z",
    durationSeconds: 142,
    disposition: "completed",
    handledBy: "ai_agent",
    outcome: "Consult booked — Tirzepatide, Thu 2:30 PM",
    summary:
      "Caller asked about the tirzepatide weight-loss program and pricing. AI explained the $399/mo program, answered two eligibility questions, and booked a new-patient consult with Dr. Reed for Thursday 2:30 PM. Intake form sent by text.",
    leadId: "ld_1",
    transcript: [
      { speaker: "ai", text: "Thank you for calling Vital Health & Wellness, this is the front desk assistant — how can I help you today?", atSecond: 0 },
      { speaker: "caller", text: "Hi, I wanted to ask about your weight loss shots — the tirzepatide one.", atSecond: 6 },
      { speaker: "ai", text: "Absolutely. Our Tirzepatide program is $399 a month and includes the medication, your provider visits, and lab monitoring. Have you done a weight-loss program with us before?", atSecond: 12 },
      { speaker: "caller", text: "No, I'd be new. How do I get started?", atSecond: 21 },
      { speaker: "ai", text: "The first step is a quick new-patient consult. Let me check what's open.", atSecond: 25, toolCall: "check_availability" },
      { speaker: "ai", text: "I have Thursday at 2:30 PM or Friday at 10:00 AM with Dr. Reed — do either of those work?", atSecond: 33 },
      { speaker: "caller", text: "Thursday at 2:30 is perfect.", atSecond: 41 },
      { speaker: "ai", text: "Great, you're booked for Thursday 2:30 PM.", atSecond: 45, toolCall: "book_appointment" },
      { speaker: "ai", text: "I'll text you the intake form now — please complete it before your visit. Anything else I can help with?", atSecond: 52, toolCall: "send_intake_link" },
      { speaker: "caller", text: "No, that's everything. Thank you!", atSecond: 60 },
    ],
  },
  {
    id: "call_2",
    direction: "inbound",
    callerName: "Jessica Morgan",
    callerNumber: "+1 (512) 555-0171",
    startedAt: "2026-05-12T08:55:00Z",
    durationSeconds: 88,
    disposition: "transferred",
    handledBy: "ai_agent",
    outcome: "Escalated to Amanda Torres — clinical question",
    summary:
      "Established patient asked whether she could increase her semaglutide dose early. AI recognized this as a clinical question, did not advise, and warm-transferred to the medical assistant with full context.",
    patientId: "p_1",
    transcript: [
      { speaker: "ai", text: "Thanks for calling Vital Health & Wellness — how can I help?", atSecond: 0 },
      { speaker: "caller", text: "Hi, it's Jessica Morgan. I was wondering if I can go up on my semaglutide dose this week?", atSecond: 5 },
      { speaker: "ai", text: "That's a question for your care team — I don't make dosing changes. Let me connect you with a medical assistant who can pull up your chart.", atSecond: 13, toolCall: "escalate_to_staff" },
      { speaker: "staff", text: "Hi Jessica, this is Amanda — I see you're asking about your dose. Let me take a look…", atSecond: 22 },
    ],
  },
  {
    id: "call_3",
    direction: "inbound",
    callerName: "Tom Bradley",
    callerNumber: "+1 (512) 555-0349",
    startedAt: "2026-05-12T06:51:00Z",
    durationSeconds: 119,
    disposition: "completed",
    handledBy: "ai_agent",
    outcome: "After-hours lead captured — NAD+ interest",
    summary:
      "Call received at 6:51 AM, before clinic open hours. AI answered questions about NAD+ therapy, captured the caller as a new lead, and texted a booking link. No staff time used.",
    leadId: "ld_2",
    transcript: [
      { speaker: "ai", text: "Thanks for calling Vital Health & Wellness. We open at 8 AM, but I can still help — what are you looking for?", atSecond: 0 },
      { speaker: "caller", text: "Do you do NAD+ infusions? A friend recommended you.", atSecond: 7 },
      { speaker: "ai", text: "We do — NAD+ is part of our longevity and energy protocols. I can text you a link to book a consult whenever you're ready. What's the best number?", atSecond: 14, toolCall: "create_lead" },
      { speaker: "caller", text: "This number is fine.", atSecond: 24 },
      { speaker: "ai", text: "Perfect, sending that now. Someone from the team will also follow up this morning.", atSecond: 28, toolCall: "send_booking_link" },
    ],
  },
  {
    id: "call_4",
    direction: "outbound",
    callerName: "Emma Brown",
    callerNumber: "+1 (512) 555-0203",
    startedAt: "2026-05-11T16:10:00Z",
    durationSeconds: 64,
    disposition: "voicemail",
    handledBy: "ai_agent",
    outcome: "No-show follow-up — voicemail left, text sent",
    summary:
      "Automated no-show recovery call after a missed follow-up. Reached voicemail; AI left a brief message and followed up with a rebooking text.",
    patientId: "p_7",
    transcript: [
      { speaker: "ai", text: "Hi Emma, this is Vital Health & Wellness following up — we missed you at your appointment today. We'd love to get you rebooked. I'll text you a link, or call us back anytime. Take care!", atSecond: 0 },
    ],
  },
  {
    id: "call_5",
    direction: "inbound",
    callerName: "Unknown",
    callerNumber: "+1 (512) 555-0411",
    startedAt: "2026-05-11T13:02:00Z",
    durationSeconds: 31,
    disposition: "completed",
    handledBy: "ai_agent",
    outcome: "Spam / robocall — ended politely",
    summary: "Likely robocall. AI detected no real intent and ended the call. No lead created.",
    transcript: [
      { speaker: "ai", text: "Thank you for calling Vital Health & Wellness — how can I help you today?", atSecond: 0 },
      { speaker: "caller", text: "[silence / automated tone]", atSecond: 6 },
      { speaker: "ai", text: "I'm not hearing anyone — I'll go ahead and end the call. Have a good day!", atSecond: 14 },
    ],
  },
];

export function getCall(id: string) {
  return calls.find((c) => c.id === id);
}

export const frontDeskStats = {
  callsHandled: 47,
  callsHandledDelta: 12,
  afterHoursCaptured: 9,
  leadsCreated: 14,
  avgResponseSeconds: 3,
  escalations: 6,
  bookingsMade: 21,
  containmentPct: 87,
};

// ── AI agents ────────────────────────────────────────────────

export const aiAgents: AiAgent[] = [
  {
    id: "ag_front_desk",
    kind: "front_desk",
    name: "AI Front Desk",
    description:
      "Answers calls, texts, and web chat 24/7. Books appointments, answers FAQs from the clinic playbook, captures leads, and escalates clinical questions to staff.",
    enabled: true,
    model: "Claude (via AWS Bedrock) + realtime voice",
    voice: "Ava — warm, professional",
    hours: "24/7",
    escalationRule: "Escalate any clinical, dosing, or billing-dispute question to staff.",
    faqCount: 38,
    tools: [
      { name: "check_availability", classification: "autonomous", enabled: true },
      { name: "book_appointment", classification: "autonomous", enabled: true },
      { name: "reschedule_appointment", classification: "autonomous", enabled: true },
      { name: "cancel_appointment", classification: "autonomous", enabled: true },
      { name: "get_faq", classification: "autonomous", enabled: true },
      { name: "create_lead", classification: "autonomous", enabled: true },
      { name: "send_intake_link", classification: "autonomous", enabled: true },
      { name: "send_payment_link", classification: "autonomous", enabled: true },
      { name: "escalate_to_staff", classification: "autonomous", enabled: true },
    ],
    stats: [
      { label: "Calls handled (7d)", value: "311" },
      { label: "Containment", value: "87%" },
      { label: "Avg pickup", value: "3s" },
    ],
  },
  {
    id: "ag_scribe",
    kind: "scribe",
    name: "AI Scribe",
    description:
      "Listens to visits with consent and drafts a structured SOAP note. The draft is never signed automatically — the provider reviews, edits, and signs.",
    enabled: true,
    model: "Claude (via AWS Bedrock)",
    hours: "On-demand during visits",
    escalationRule: "All notes require provider review and signature before locking.",
    faqCount: 0,
    tools: [
      { name: "transcribe_visit", classification: "autonomous", enabled: true },
      { name: "draft_chart_note", classification: "requires_approval", enabled: true },
      { name: "propose_followup_task", classification: "requires_approval", enabled: true },
    ],
    stats: [
      { label: "Notes drafted (7d)", value: "62" },
      { label: "Avg draft time", value: "31s" },
      { label: "Edited before sign", value: "44%" },
    ],
  },
  {
    id: "ag_copilot",
    kind: "inbox_copilot",
    name: "Inbox Copilot",
    description:
      "Drafts suggested replies in the unified inbox using patient context. Suggestions only — staff edit and send. Never sends on its own.",
    enabled: true,
    model: "Claude (via AWS Bedrock)",
    hours: "During inbox activity",
    escalationRule: "Suggestion-only. No autonomous sending on the inbox surface.",
    faqCount: 38,
    tools: [
      { name: "draft_reply", classification: "requires_approval", enabled: true },
      { name: "summarize_thread", classification: "autonomous", enabled: true },
    ],
    stats: [
      { label: "Suggestions (7d)", value: "204" },
      { label: "Used as-is", value: "61%" },
      { label: "Edited & sent", value: "27%" },
    ],
  },
  {
    id: "ag_nurture",
    kind: "lead_nurture",
    name: "Lead Nurture",
    description:
      "Follows up with new and cold leads across SMS and email until they book or opt out. Hands warm leads to staff.",
    enabled: false,
    model: "Claude (via AWS Bedrock)",
    hours: "Business hours",
    escalationRule: "Hand any lead that books or replies with intent to the assigned owner.",
    faqCount: 38,
    tools: [
      { name: "send_nurture_message", classification: "autonomous", enabled: true },
      { name: "create_task", classification: "autonomous", enabled: true },
      { name: "send_payment_link", classification: "requires_approval", enabled: true },
    ],
    stats: [
      { label: "Status", value: "Paused" },
      { label: "Leads in nurture", value: "0" },
      { label: "—", value: "—" },
    ],
  },
];

export function getAgent(id: string) {
  return aiAgents.find((a) => a.id === id);
}

// ── AI action log ────────────────────────────────────────────

export const aiActions: AiAction[] = [
  { id: "act_1", agentId: "ag_front_desk", agentName: "AI Front Desk", tool: "book_appointment", summary: "Booked Tirzepatide consult for Rachel Foster — Thu 2:30 PM", status: "executed", at: "2026-05-12T09:40:00Z" },
  { id: "act_2", agentId: "ag_front_desk", agentName: "AI Front Desk", tool: "escalate_to_staff", summary: "Escalated dosing question from Jessica Morgan to Amanda Torres", status: "executed", at: "2026-05-12T08:56:00Z" },
  { id: "act_3", agentId: "ag_scribe", agentName: "AI Scribe", tool: "draft_chart_note", summary: "Drafted follow-up SOAP note for Marcus Johnson", status: "queued_for_approval", at: "2026-05-12T08:30:00Z" },
  { id: "act_4", agentId: "ag_front_desk", agentName: "AI Front Desk", tool: "create_lead", summary: "Captured after-hours lead — Tom Bradley (NAD+)", status: "executed", at: "2026-05-12T06:53:00Z" },
  { id: "act_5", agentId: "ag_copilot", agentName: "Inbox Copilot", tool: "draft_reply", summary: "Drafted reply for Sophia Davis billing thread", status: "queued_for_approval", at: "2026-05-11T15:35:00Z" },
];

// ── Approval queue ───────────────────────────────────────────

export const approvalItems: ApprovalItem[] = [
  {
    id: "ap_1",
    kind: "scribe_note",
    title: "Chart note draft — Marcus Johnson",
    detail: "AI Scribe drafted a follow-up SOAP note from the May 12 visit. Review and sign to lock.",
    patientName: "Marcus Johnson",
    proposedByAgentName: "AI Scribe",
    createdAt: "2026-05-12T08:30:00Z",
    payload: [
      { label: "Visit type", value: "Weight-loss follow-up" },
      { label: "Provider", value: "Dr. Marcus Reed" },
      { label: "Sections", value: "Subjective, Objective, Assessment, Plan" },
    ],
  },
  {
    id: "ap_2",
    kind: "inventory_deduction",
    title: "Inventory deduction — Tirzepatide 10mg",
    detail: "AI Scribe detected an in-clinic administration. Confirm to deduct 1 vial from lot TZ-2614.",
    patientName: "Sarah Kim",
    proposedByAgentName: "AI Scribe",
    createdAt: "2026-05-12T08:12:00Z",
    payload: [
      { label: "Product", value: "Tirzepatide 10mg/mL" },
      { label: "Lot", value: "TZ-2614" },
      { label: "Quantity", value: "1 vial" },
    ],
  },
  {
    id: "ap_3",
    kind: "task_proposal",
    title: "Follow-up task — David Anderson",
    detail: "David reported nausea in his check-in. AI proposes a provider follow-up task.",
    patientName: "David Anderson",
    proposedByAgentName: "AI Front Desk",
    createdAt: "2026-05-12T08:40:00Z",
    payload: [
      { label: "Assign to", value: "Dr. Marcus Reed" },
      { label: "Due", value: "Within 24 hours" },
      { label: "Reason", value: "Side-effect check-in: nausea" },
    ],
  },
  {
    id: "ap_4",
    kind: "outbound_message",
    title: "Reactivation message — 18 dormant patients",
    detail: "Lead Nurture drafted a winback SMS for patients with no visit in 60+ days. Review copy before send.",
    proposedByAgentName: "Lead Nurture",
    createdAt: "2026-05-11T17:00:00Z",
    payload: [
      { label: "Audience", value: "18 patients · no visit 60d+" },
      { label: "Channel", value: "SMS" },
      { label: "Preview", value: "\"We miss you at Vital Health! Here's $50 toward your next visit…\"" },
    ],
  },
  {
    id: "ap_5",
    kind: "charge_proposal",
    title: "Charge proposal — Sarah Kim visit",
    detail: "AI Scribe matched today's visit to a service. Confirm to add the charge at checkout.",
    patientName: "Sarah Kim",
    proposedByAgentName: "AI Scribe",
    createdAt: "2026-05-12T08:14:00Z",
    payload: [
      { label: "Service", value: "Tirzepatide injection visit" },
      { label: "Amount", value: "$129.00" },
      { label: "Applies to", value: "Wellness membership — covered" },
    ],
  },
];

// ── AI Scribe — recordings & a sample draft ──────────────────

export const scribeRecordings: ScribeRecording[] = [
  { id: "rec_1", patientId: "p_2", visitType: "Weight-loss follow-up", recordedAt: "2026-05-12T08:20:00Z", durationSeconds: 612, status: "draft_ready", providerUserId: "u_2" },
  { id: "rec_2", patientId: "p_3", visitType: "Tirzepatide injection visit", recordedAt: "2026-05-12T08:05:00Z", durationSeconds: 418, status: "draft_ready", providerUserId: "u_3" },
  { id: "rec_3", patientId: "p_6", visitType: "New patient consult", recordedAt: "2026-05-12T09:30:00Z", durationSeconds: 0, status: "transcribing", providerUserId: "u_1" },
  { id: "rec_4", patientId: "p_9", visitType: "Longevity follow-up", recordedAt: "2026-05-11T15:40:00Z", durationSeconds: 533, status: "signed", providerUserId: "u_1" },
  { id: "rec_5", patientId: "p_12", visitType: "Hormone follow-up", recordedAt: "2026-05-11T14:10:00Z", durationSeconds: 487, status: "signed", providerUserId: "u_2" },
];

export const scribeDrafts: Record<string, ScribeDraft> = {
  rec_1: {
    recordingId: "rec_1",
    soap: [
      { section: "Subjective", body: "32-year-old female on semaglutide for weight management, week 12. Reports good appetite control and no nausea on the current dose. Energy stable. Adherent to weekly injections. Walking 4×/week; diet improving. No new concerns." },
      { section: "Objective", body: "Weight 184 lb (down 6 lb since last visit, 21 lb total). BP 118/74. HR 68. No injection-site reactions noted. Tolerating titration well." },
      { section: "Assessment", body: "Obesity, responding well to GLP-1 therapy. On track with weight-loss protocol; no titration barriers. A1c due — last value 90+ days ago." },
      { section: "Plan", body: "Continue semaglutide at current dose. Order A1c + lipid panel before next refill. Follow up in 4 weeks. Reinforce protein intake and hydration. Patient to log weekly weights in portal." },
    ],
    transcript: [
      { speaker: "Dr. Reed", text: "How have you been feeling on the current dose?" },
      { speaker: "Marcus", text: "Pretty good — appetite's under control and the nausea is gone now." },
      { speaker: "Dr. Reed", text: "Great. Weight's down another six pounds. Any injection site issues?" },
      { speaker: "Marcus", text: "No, all good there. I've been walking most days." },
      { speaker: "Dr. Reed", text: "Let's keep the dose the same and get labs before your next refill — your A1c is due." },
    ],
  },
};
