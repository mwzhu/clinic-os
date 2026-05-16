import { performance } from "node:perf_hooks";

import { verifyVoiceStreamToken } from "../../packages/integrations/twilio/stream-token.ts";
import { frontDeskMilestoneOneTools } from "../../packages/ai/tools/front-desk-tools.ts";
import type {
  RealtimeProviderSession,
  RealtimeProviderEvent,
} from "../../packages/ai/providers/realtime.ts";
import { LocalCallStore } from "./call-store.ts";
import { LocalRecordingSink } from "./recording.ts";
import { TranscriptAssembler } from "./transcript.ts";
import { loadDisclosureAudioAsset } from "./audio/disclosure-audio.ts";
import type {
  AudioCodec,
  CallContext,
  CallSessionMetrics,
  CallState,
  TwilioConnection,
  TwilioInboundMessage,
  TwilioMediaMessage,
} from "./types.ts";
import { ToolBridge } from "./tool-bridge.ts";

export interface CallSessionInput {
  connection: TwilioConnection;
  realtime: RealtimeProviderSession;
  tools: ToolBridge;
  codec: AudioCodec;
  callStore?: LocalCallStore;
  recordingRootDir?: string;
  idleTimeoutMs?: number;
}

export class CallSession {
  state: CallState = "idle";
  context: CallContext | null = null;
  readonly metrics: CallSessionMetrics = {
    toolLatenciesMs: [],
    clearEvents: 0,
  };

  private readonly connection: TwilioConnection;
  private readonly realtime: RealtimeProviderSession;
  private readonly tools: ToolBridge;
  private readonly codec: AudioCodec;
  private readonly callStore: LocalCallStore;
  private readonly recordingRootDir: string;
  private readonly idleTimeoutMs: number;
  private readonly transcript = new TranscriptAssembler();
  private recording: LocalRecordingSink | null = null;
  private assistantAudioBuffered = false;
  private timeout: NodeJS.Timeout | null = null;
  private queue = Promise.resolve();
  private failingToCallback = false;

  constructor(input: CallSessionInput) {
    this.connection = input.connection;
    this.realtime = input.realtime;
    this.tools = input.tools;
    this.codec = input.codec;
    this.callStore = input.callStore ?? new LocalCallStore();
    this.recordingRootDir = input.recordingRootDir ?? process.cwd();
    this.idleTimeoutMs = input.idleTimeoutMs ?? 30_000;
    this.realtime.onEvent((event) => {
      this.enqueue(() => this.handleRealtimeEvent(event));
    });
  }

  receiveTwilioMessage(message: TwilioInboundMessage) {
    this.enqueue(() => this.handleTwilioMessage(message));
  }

  waitForIdle() {
    return this.queue;
  }

  async handleTwilioMessage(message: TwilioInboundMessage) {
    this.bumpTimeout();

    if (message.event === "connected") {
      this.state = "connected";
      return;
    }

    if (message.event === "start") {
      await this.startCall(message);
      return;
    }

    if (message.event === "media") {
      await this.handleInboundAudio(message);
      return;
    }

    if (message.event === "stop") {
      await this.endCall(this.state === "transferring" ? "transferred" : "completed");
    }
  }

  async endCall(disposition: "completed" | "transferred" | "failed" = "completed") {
    if (this.state === "ended") {
      return;
    }

    this.state = "ended";
    this.clearTimeout();
    this.realtime.close();

    const recording = await this.recording?.finalize();

    if (this.context) {
      await this.callStore.upsert({
        id: `call_${this.context.callSid}`,
        callSid: this.context.callSid,
        clinicId: this.context.clinicId,
        channelAccountId: this.context.channelAccountId,
        state: this.state,
        disposition,
        startedAt: this.context.startedAt,
        endedAt: new Date().toISOString(),
        recording: {
          consentState: this.context.consentState,
          storageUri: recording?.storageUri,
          frameCount: recording?.frameCount,
        },
        transcript: this.transcript.all(),
        metrics: {
          responseLatencyMs:
            this.metrics.firstInboundAt && this.metrics.firstResponseAfterInboundAt
              ? Math.round(this.metrics.firstResponseAfterInboundAt - this.metrics.firstInboundAt)
              : undefined,
          toolLatenciesMs: this.metrics.toolLatenciesMs,
          clearEvents: this.metrics.clearEvents,
        },
      });
    }
  }

  private async startCall(message: Extract<TwilioInboundMessage, { event: "start" }>) {
    const params = message.start.customParameters ?? {};
    const tokenResult = verifyVoiceStreamToken(params.stream_token);

    if (!tokenResult.ok || (message.start.callSid && message.start.callSid !== tokenResult.claims.callSid)) {
      this.state = "ended";
      this.connection.close?.();
      return;
    }

    this.context = {
      callSid: tokenResult.claims.callSid,
      streamSid: message.start.streamSid,
      clinicId: tokenResult.claims.clinicId,
      channelAccountId: tokenResult.claims.channelAccountId,
      startedAt: new Date().toISOString(),
      consentState: this.resolveConsentState(params),
    };
    this.state = "greeting";
    this.recording = new LocalRecordingSink({
      callSid: this.context.callSid,
      consentState: this.context.consentState,
      rootDir: this.recordingRootDir,
    });

    await this.realtime.configure({
      model: process.env.REALTIME_MODEL || "mock-realtime",
      voice: process.env.REALTIME_VOICE || "front-desk-demo",
      instructions: [
        "You are a front-desk AI receptionist for a peptide and aesthetics clinic.",
        "For Milestone 1, have a scripted non-PHI conversation only.",
        "Never book, reschedule, cancel, handle payments, change doses, approve refills, or sign orders.",
        "Escalate clinical, dosing, adverse-symptom, billing-dispute, or emergency language.",
      ].join("\n"),
      inputAudioFormat: "g711_ulaw",
      outputAudioFormat: "g711_ulaw",
      tools: frontDeskMilestoneOneTools,
    });

    this.playDisclosure();
    this.state = "conversing";
  }

  private async handleInboundAudio(message: TwilioMediaMessage) {
    if (!this.context || this.state === "ended") {
      return;
    }

    if (!this.metrics.firstInboundAt) {
      this.metrics.firstInboundAt = performance.now();
    }

    this.recording?.append({ direction: "inbound", payload: message.media.payload });

    await this.realtime.appendInputAudio(this.codec.toProviderAudio(message));
  }

  private async handleRealtimeEvent(event: RealtimeProviderEvent) {
    if (!this.context || this.state === "ended") {
      return;
    }

    if (event.type === "response.audio.delta") {
      this.sendAssistantAudioPayload(this.codec.toTwilioPayload(event.audio));
      return;
    }

    if (event.type === "conversation.item.input_audio_transcription.completed") {
      if (event.transcript.trim()) {
        this.transcript.add({ speaker: "caller", text: event.transcript });
      }
      return;
    }

    if (event.type === "response.audio_transcript.done") {
      if (event.transcript.trim()) {
        this.transcript.add({ speaker: "ai", text: event.transcript });
      }
      return;
    }

    if (event.type === "input_audio_buffer.speech_started" && this.assistantAudioBuffered) {
      this.connection.send({ event: "clear", streamSid: this.context.streamSid });
      this.metrics.clearEvents += 1;
      this.assistantAudioBuffered = false;
      return;
    }

    if (event.type === "response.function_call_arguments.done") {
      this.state = "tool_pending";
      let args: Record<string, unknown>;

      try {
        args = JSON.parse(event.arguments) as Record<string, unknown>;
      } catch {
        await this.failToCallback();
        return;
      }

      const output = await this.tools.callTool({
        name: event.name,
        args,
        context: {
          callSid: this.context.callSid,
          clinicId: this.context.clinicId,
          channelAccountId: this.context.channelAccountId,
          idempotencyKey: `${this.context.callSid}:${event.name}:${event.call_id}`,
        },
      });
      const latency = this.tools.calls.at(-1)?.latencyMs;
      const result = output as { code?: string };

      if (typeof latency === "number") {
        this.metrics.toolLatenciesMs.push(latency);
      }

      this.transcript.add({
        speaker: "ai",
        text: `Tool completed: ${event.name}`,
        toolCall: event.name,
      });
      this.state = result.code === "transfer_started" ? "transferring" : "conversing";
      await this.realtime.submitToolOutput(event.call_id, output);
      return;
    }

    if (event.type === "response.done") {
      this.assistantAudioBuffered = false;
      return;
    }

    if (event.type === "error") {
      await this.failToCallback();
    }
  }

  private async failToCallback() {
    if (!this.context || this.failingToCallback) {
      return;
    }

    this.failingToCallback = true;
    this.state = "wrapping_up";
    await this.speak("I am having trouble with the phone system. I will ask the team to call you back.");
    await this.tools.callTool({
      name: "capture_callback_request",
      args: { reason: "Voice runtime failure" },
      context: {
        callSid: this.context.callSid,
        clinicId: this.context.clinicId,
        channelAccountId: this.context.channelAccountId,
        idempotencyKey: `${this.context.callSid}:callback:runtime_failure`,
      },
    });
    await this.endCall("failed");
  }

  private async speak(text: string) {
    this.transcript.add({ speaker: "ai", text });

    try {
      await this.realtime.createResponse(text);
    } catch {
      // If the speech provider itself is down, the transcript still records the intended handoff.
    }
  }

  private playDisclosure() {
    const disclosure = loadDisclosureAudioAsset();
    this.transcript.add({ speaker: "ai", text: disclosure.text });
    this.sendAssistantAudioPayload(this.codec.toTwilioPayload(disclosure.audio));
  }

  private sendAssistantAudioPayload(payload: string) {
    if (!this.context) {
      return;
    }

    if (!this.metrics.firstOutboundAt) {
      this.metrics.firstOutboundAt = performance.now();
    }
    if (this.metrics.firstInboundAt && !this.metrics.firstResponseAfterInboundAt) {
      this.metrics.firstResponseAfterInboundAt = performance.now();
    }

    this.recording?.append({ direction: "outbound", payload });
    this.assistantAudioBuffered = true;
    this.connection.send({
      event: "media",
      streamSid: this.context.streamSid,
      media: { payload },
    });
    this.connection.send({
      event: "mark",
      streamSid: this.context.streamSid,
      mark: { name: `assistant-audio-${Date.now()}` },
    });
  }

  private bumpTimeout() {
    this.clearTimeout();
    this.timeout = setTimeout(() => {
      void this.failToCallback();
    }, this.idleTimeoutMs);
  }

  private clearTimeout() {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
  }

  private resolveConsentState(params: Record<string, string | undefined>) {
    if (process.env.VOICE_RECORDING_MODE === "off" || params.recording_consent === "not_recorded") {
      return "not_recorded" as const;
    }

    return "disclosed_recording" as const;
  }

  private enqueue(task: () => Promise<void>) {
    this.queue = this.queue
      .then(task)
      .catch(() => {
        void this.failToCallback();
      });
  }
}
