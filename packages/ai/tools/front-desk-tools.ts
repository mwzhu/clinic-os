import type { RealtimeToolSchema } from "../providers/realtime.ts";

export type FrontDeskToolName =
  | "get_faq"
  | "capture_callback_request"
  | "escalate_to_staff"
  | "leave_for_followup";

export interface ToolContext {
  callSid: string;
  clinicId: string;
  channelAccountId: string;
  idempotencyKey: string;
}

export interface ToolCallInput {
  name: string;
  args: Record<string, unknown>;
  context: ToolContext;
}

export interface ToolCallLog {
  name: string;
  args: Record<string, unknown>;
  context: ToolContext;
  latencyMs: number;
  result: unknown;
}

export const frontDeskMilestoneOneTools: RealtimeToolSchema[] = [
  {
    name: "get_faq",
    description: "Answer a non-clinical front-desk FAQ from the clinic playbook.",
    parameters: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "The non-clinical FAQ topic, such as hours, location, parking, or services.",
        },
      },
      required: ["topic"],
    },
  },
  {
    name: "capture_callback_request",
    description: "Queue a callback when the caller needs staff and nobody is immediately available.",
    parameters: {
      type: "object",
      properties: {
        reason: { type: "string" },
      },
      required: ["reason"],
    },
  },
  {
    name: "leave_for_followup",
    description: "End gracefully and leave a staff follow-up task.",
    parameters: {
      type: "object",
      properties: {
        reason: { type: "string" },
      },
      required: ["reason"],
    },
  },
  {
    name: "escalate_to_staff",
    description: "Escalate the call to staff for clinical, billing-dispute, emergency, or unclear requests.",
    parameters: {
      type: "object",
      properties: {
        reason: { type: "string" },
        urgency: { type: "string", enum: ["routine", "urgent", "emergency"] },
      },
      required: ["reason"],
    },
  },
];

export function isMilestoneOneTool(name: string): name is FrontDeskToolName {
  return frontDeskMilestoneOneTools.some((tool) => tool.name === name);
}
