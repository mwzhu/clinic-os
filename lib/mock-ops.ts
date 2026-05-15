// Mock data — Operations & Revenue (tasks, service catalog, packages, GFE).
// Prototype only.

import type {
  ClinicPackage,
  GfeExam,
  GiftCard,
  PatientPackage,
  ServiceCatalogItem,
  Task,
} from "./types";

// ── Tasks ────────────────────────────────────────────────────

export const tasks: Task[] = [
  {
    id: "tk_1",
    title: "Review nausea report — David Anderson",
    description: "Side-effect check-in flagged moderate nausea. Confirm dose tolerance before next refill.",
    assigneeUserId: "u_2",
    dueAt: "2026-05-12T17:00:00Z",
    status: "open",
    priority: "high",
    linkedEntityType: "patient",
    linkedEntityLabel: "David Anderson",
    source: "ai_agent",
  },
  {
    id: "tk_2",
    title: "Call back — Jessica Morgan dosing question",
    description: "AI escalated a dosing question. Pull chart and call.",
    assigneeUserId: "u_4",
    dueAt: "2026-05-12T14:00:00Z",
    status: "in_progress",
    priority: "high",
    linkedEntityType: "patient",
    linkedEntityLabel: "Jessica Morgan",
    source: "ai_agent",
  },
  {
    id: "tk_3",
    title: "Verify pharmacy fax — Tirzepatide order",
    description: "Confirm Hallandale received the packet for order #MO-1042.",
    assigneeUserId: "u_4",
    dueAt: "2026-05-12T16:00:00Z",
    status: "open",
    priority: "normal",
    linkedEntityType: "order",
    linkedEntityLabel: "Order #MO-1042",
    source: "human",
  },
  {
    id: "tk_4",
    title: "Follow up — Kevin Nguyen (no reply)",
    description: "Lead has not responded to two nurture messages. Personal call.",
    assigneeUserId: "u_5",
    dueAt: "2026-05-13T15:00:00Z",
    status: "open",
    priority: "normal",
    linkedEntityType: "lead",
    linkedEntityLabel: "Kevin Nguyen",
    source: "ai_agent",
  },
  {
    id: "tk_5",
    title: "Restock Semaglutide — low inventory",
    description: "On-hand below threshold. Place reorder with compounding pharmacy.",
    assigneeUserId: "u_4",
    dueAt: "2026-05-13T12:00:00Z",
    status: "open",
    priority: "high",
    source: "ai_agent",
  },
  {
    id: "tk_6",
    title: "Resolve double-charge — Sophia Davis",
    description: "Patient emailed about a duplicate membership charge. Review Stripe and refund if confirmed.",
    assigneeUserId: "u_6",
    dueAt: "2026-05-12T18:00:00Z",
    status: "open",
    priority: "normal",
    linkedEntityType: "conversation",
    linkedEntityLabel: "Billing thread",
    source: "human",
  },
  {
    id: "tk_7",
    title: "Prep new-patient charts for tomorrow",
    description: "Three consults on the Thursday schedule — confirm intake forms complete.",
    assigneeUserId: "u_5",
    dueAt: "2026-05-13T09:00:00Z",
    status: "open",
    priority: "low",
    source: "human",
  },
  {
    id: "tk_8",
    title: "Sign chart note — Marcus Johnson",
    description: "AI Scribe draft ready for review and signature.",
    assigneeUserId: "u_2",
    dueAt: "2026-05-12T13:00:00Z",
    status: "done",
    priority: "normal",
    linkedEntityType: "patient",
    linkedEntityLabel: "Marcus Johnson",
    source: "ai_agent",
  },
  {
    id: "tk_9",
    title: "Order labs — Sarah Kim",
    description: "Metabolic panel due before next titration.",
    assigneeUserId: "u_3",
    dueAt: "2026-05-11T12:00:00Z",
    status: "done",
    priority: "normal",
    linkedEntityType: "patient",
    linkedEntityLabel: "Sarah Kim",
    source: "human",
  },
];

// ── Service catalog ──────────────────────────────────────────

export const serviceCatalog: ServiceCatalogItem[] = [
  { id: "sv_1", name: "New patient consult", category: "Consult", durationMinutes: 30, priceCents: 9900, requiresRoom: true, requiresGfe: false },
  { id: "sv_2", name: "Semaglutide injection visit", category: "Weight loss", durationMinutes: 15, priceCents: 12900, requiresRoom: true, requiresGfe: true, linkedProtocol: "Semaglutide Weight Management" },
  { id: "sv_3", name: "Tirzepatide injection visit", category: "Weight loss", durationMinutes: 15, priceCents: 12900, requiresRoom: true, requiresGfe: true, linkedProtocol: "Tirzepatide Weight Management" },
  { id: "sv_4", name: "NAD+ IV infusion", category: "Longevity", durationMinutes: 90, priceCents: 35000, requiresRoom: true, requiresGfe: true, linkedProtocol: "NAD+ Longevity" },
  { id: "sv_5", name: "Sermorelin follow-up", category: "Recovery", durationMinutes: 20, priceCents: 8900, requiresRoom: false, requiresGfe: false, linkedProtocol: "Sermorelin Recovery" },
  { id: "sv_6", name: "Lab draw", category: "Diagnostics", durationMinutes: 15, priceCents: 4500, requiresRoom: true, requiresGfe: false },
  { id: "sv_7", name: "Body composition scan", category: "Diagnostics", durationMinutes: 20, priceCents: 5900, requiresRoom: true, requiresGfe: false },
  { id: "sv_8", name: "Hormone consult", category: "Hormone", durationMinutes: 45, priceCents: 19900, requiresRoom: true, requiresGfe: true, linkedProtocol: "Hormone Optimization" },
];

export function getService(id: string) {
  return serviceCatalog.find((s) => s.id === id);
}

// ── Packages, patient packages, gift cards ───────────────────

export const clinicPackages: ClinicPackage[] = [
  { id: "pk_1", name: "Semaglutide 3-Month Package", serviceName: "Semaglutide injection visit", creditCount: 12, priceCents: 129900, expiryDays: 120, activeBuyers: 34 },
  { id: "pk_2", name: "NAD+ Infusion 5-Pack", serviceName: "NAD+ IV infusion", creditCount: 5, priceCents: 149900, expiryDays: 180, activeBuyers: 18 },
  { id: "pk_3", name: "Lab Monitoring Bundle", serviceName: "Lab draw", creditCount: 6, priceCents: 24900, expiryDays: 365, activeBuyers: 52 },
  { id: "pk_4", name: "Body Comp Quarterly", serviceName: "Body composition scan", creditCount: 4, priceCents: 19900, expiryDays: 365, activeBuyers: 27 },
];

export const patientPackages: PatientPackage[] = [
  { id: "pp_1", patientId: "p_1", packageName: "Semaglutide 3-Month Package", creditsRemaining: 7, creditsTotal: 12, expiresAt: "2026-08-20" },
  { id: "pp_2", patientId: "p_3", packageName: "Lab Monitoring Bundle", creditsRemaining: 4, creditsTotal: 6, expiresAt: "2026-12-01" },
  { id: "pp_3", patientId: "p_9", packageName: "NAD+ Infusion 5-Pack", creditsRemaining: 2, creditsTotal: 5, expiresAt: "2026-09-15" },
  { id: "pp_4", patientId: "p_4", packageName: "Semaglutide 3-Month Package", creditsRemaining: 10, creditsTotal: 12, expiresAt: "2026-09-01" },
];

export const giftCards: GiftCard[] = [
  { id: "gc_1", code: "VITAL-7F2A-9C", initialCents: 20000, balanceCents: 20000, purchaserName: "Sophia Davis", issuedAt: "2026-05-09", status: "active" },
  { id: "gc_2", code: "VITAL-3B1E-4K", initialCents: 50000, balanceCents: 12500, purchaserName: "James Wilson", issuedAt: "2026-04-22", status: "active" },
  { id: "gc_3", code: "VITAL-9D8C-2M", initialCents: 10000, balanceCents: 0, purchaserName: "Charlotte King", issuedAt: "2026-03-15", status: "redeemed" },
];

export const revenueStats = {
  todaySalesCents: 184700,
  todayTransactions: 11,
  packageRevenueCents: 4218000,
  activePackages: 131,
  giftCardLiabilityCents: 32500,
};

// ── Good Faith Exams ─────────────────────────────────────────

export const gfeExams: GfeExam[] = [
  { id: "gfe_1", patientId: "p_1", status: "completed", providerUserId: "u_1", completedAt: "2026-03-02", expiresAt: "2027-03-02", eligibleServices: ["Semaglutide injection visit", "Lab draw"] },
  { id: "gfe_2", patientId: "p_2", status: "completed", providerUserId: "u_2", completedAt: "2026-02-18", expiresAt: "2027-02-18", eligibleServices: ["Semaglutide injection visit"] },
  { id: "gfe_3", patientId: "p_3", status: "completed", providerUserId: "u_3", completedAt: "2025-06-01", expiresAt: "2026-06-01", eligibleServices: ["Tirzepatide injection visit"] },
  { id: "gfe_4", patientId: "p_6", status: "scheduled", providerUserId: "u_1", eligibleServices: [] },
  { id: "gfe_5", patientId: "p_11", status: "not_started", eligibleServices: [] },
  { id: "gfe_6", patientId: "p_5", status: "expired", providerUserId: "u_2", completedAt: "2025-04-20", expiresAt: "2026-04-20", eligibleServices: ["Tirzepatide injection visit"] },
  { id: "gfe_7", patientId: "p_9", status: "completed", providerUserId: "u_1", completedAt: "2026-01-10", expiresAt: "2027-01-10", eligibleServices: ["NAD+ IV infusion", "Lab draw"] },
];
