import { performance } from "node:perf_hooks";

import type {
  FrontDeskToolName,
  ToolCallInput,
  ToolCallLog,
} from "../tools/front-desk-tools.ts";
import { isMilestoneOneTool } from "../tools/front-desk-tools.ts";

export class ToolBridge {
  readonly calls: ToolCallLog[] = [];
  private readonly idempotencyResults = new Map<string, unknown>();

  async callTool(input: ToolCallInput) {
    const started = performance.now();

    if (!isMilestoneOneTool(input.name)) {
      throw new Error(`Tool is not registered for the Milestone 1 voice skeleton: ${input.name}`);
    }

    const existing = this.idempotencyResults.get(input.context.idempotencyKey);
    if (existing) {
      return existing;
    }

    const result = await this.dispatch({ ...input, name: input.name });
    this.idempotencyResults.set(input.context.idempotencyKey, result);

    this.calls.push({
      name: input.name,
      args: input.args,
      context: input.context,
      latencyMs: Math.round(performance.now() - started),
      result,
    });

    return result;
  }

  private async dispatch(input: ToolCallInput & { name: FrontDeskToolName }) {
    switch (input.name) {
      case "get_faq":
        return {
          status: "success",
          code: "faq_found",
          answer:
            "We are open Monday through Friday from 8 AM to 5 PM, and Saturday from 9 AM to noon.",
          topic: String(input.args.topic || "general"),
          clinic_id: input.context.clinicId,
        };
      case "capture_callback_request":
      case "leave_for_followup":
        return {
          status: "success",
          code: "callback_task_created",
          task: {
            reason: String(input.args.reason || "Caller requested follow-up."),
            clinic_id: input.context.clinicId,
            call_sid: input.context.callSid,
          },
        };
      case "escalate_to_staff":
        return {
          status: "success",
          code: "transfer_started",
          transfer: {
            reason: String(input.args.reason || "Caller needs staff."),
            urgency: String(input.args.urgency || "routine"),
            clinic_id: input.context.clinicId,
            call_sid: input.context.callSid,
          },
        };
      default:
        input.name satisfies never;
        throw new Error(`Unhandled tool: ${input.name}`);
    }
  }
}
