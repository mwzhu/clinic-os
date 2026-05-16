import { EventEmitter } from "node:events";
import { rm, readFile } from "node:fs/promises";
import path from "node:path";

import { signVoiceStreamToken } from "../../../packages/integrations/twilio/stream-token.ts";
import type {
  RealtimeInputAudio,
  RealtimeOutputAudio,
  RealtimeProviderEvent,
  RealtimeProviderSession,
  RealtimeSessionConfig,
} from "../../../packages/ai/providers/realtime.ts";
import { TwilioMulawCodec } from "../audio/twilio-codec.ts";
import { CallSession } from "../call-session.ts";
import { LocalCallStore, type StoredCall } from "../call-store.ts";
import { ToolBridge } from "../tool-bridge.ts";
import type { TwilioConnection, TwilioOutboundMessage } from "../types.ts";

const ACCEPTANCE_MEDIAN_MS = 800;

type Script = "faq" | "escalate" | "followup" | "error" | "silent";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function encodeMockAudioText(text: string) {
  return Buffer.from(text, "utf8").toString("base64");
}

function decodeMockAudioText(payload: string) {
  return Buffer.from(payload, "base64").toString("utf8");
}

class MockTwilioConnection implements TwilioConnection {
  readonly sent: TwilioOutboundMessage[] = [];
  closed = false;

  send(message: TwilioOutboundMessage) {
    this.sent.push(message);
  }

  close() {
    this.closed = true;
  }
}

class ScriptedRealtimeSession implements RealtimeProviderSession {
  private readonly events = new EventEmitter();
  private readonly script: Script;
  private receivedAudioFrames = 0;

  constructor(script: Script) {
    this.script = script;
  }

  async configure(config: RealtimeSessionConfig) {
    this.emit({ type: "session.created", model: config.model });
  }

  async createResponse(instructions?: string) {
    if (!instructions) {
      return;
    }

    this.emitAudio(instructions);
    this.emit({ type: "response.audio_transcript.done", transcript: instructions });
    this.emit({ type: "response.done" });
  }

  async appendInputAudio(audio: RealtimeInputAudio) {
    this.receivedAudioFrames += 1;
    const transcript = decodeMockAudioText(audio.payload);

    if (transcript.trim()) {
      this.emit({ type: "conversation.item.input_audio_transcription.completed", transcript });
    }

    if (this.script === "error") {
      this.emit({ type: "error", message: "Injected provider failure" });
      return;
    }

    if (this.script === "silent") {
      return;
    }

    if (this.script === "faq") {
      if (this.receivedAudioFrames > 1) {
        this.emit({ type: "input_audio_buffer.speech_started" });
        return;
      }

      void this.emitToolFlow({
        filler: "Let me check that for you.",
        name: "get_faq",
        args: { topic: "hours" },
        callId: "call_get_faq_1",
      });
      return;
    }

    if (this.script === "escalate") {
      void this.emitToolFlow({
        filler: "Let me get you to the right person.",
        name: "escalate_to_staff",
        args: { reason: "Clinical question", urgency: "routine" },
        callId: "call_escalate_1",
      });
      return;
    }

    if (this.script === "followup") {
      void this.emitToolFlow({
        filler: "I will leave this for the team.",
        name: "leave_for_followup",
        args: { reason: "Caller wants staff follow-up" },
        callId: "call_followup_1",
      });
    }
  }

  async submitToolOutput(_callId: string, output: unknown) {
    const answer =
      typeof output === "object" && output && "answer" in output
        ? String(output.answer)
        : "I have logged that for the team.";

    this.emitAudio(answer);
    this.emit({ type: "response.audio_transcript.done", transcript: answer });
    this.emit({ type: "response.done" });
  }

  close() {}

  onEvent(listener: (event: RealtimeProviderEvent) => void) {
    this.events.on("event", listener);
  }

  private async emitToolFlow(input: {
    filler: string;
    name: string;
    args: Record<string, unknown>;
    callId: string;
  }) {
    await sleep(90);
    this.emitAudio(input.filler);
    this.emit({ type: "response.audio_transcript.done", transcript: input.filler });

    await sleep(35);
    this.emit({
      type: "response.function_call_arguments.done",
      call_id: input.callId,
      name: input.name,
      arguments: JSON.stringify(input.args),
    });
  }

  private emitAudio(text: string) {
    const audio: RealtimeOutputAudio = {
      encoding: "g711_ulaw",
      sampleRate: 8000,
      payload: encodeMockAudioText(text),
    };
    this.emit({ type: "response.audio.delta", audio });
  }

  private emit(event: RealtimeProviderEvent) {
    this.events.emit("event", event);
  }
}

async function readCalls(callStorePath: string) {
  try {
    return JSON.parse(await readFile(callStorePath, "utf8")) as StoredCall[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function runCall(input: {
  rootDir: string;
  script: Script;
  callSid: string;
  utterances?: string[];
  token?: string;
  recordingConsent?: "not_recorded";
  idleTimeoutMs?: number;
  stop?: boolean;
  waitMs?: number;
}) {
  const codec = new TwilioMulawCodec();
  const connection = new MockTwilioConnection();
  const tools = new ToolBridge();
  const callStorePath = path.join(input.rootDir, "calls.json");
  const session = new CallSession({
    connection,
    realtime: new ScriptedRealtimeSession(input.script),
    tools,
    codec,
    callStore: new LocalCallStore(callStorePath),
    recordingRootDir: input.rootDir,
    idleTimeoutMs: input.idleTimeoutMs ?? 5_000,
  });
  const streamSid = `MZ_${input.callSid}`;
  const token =
    input.token ??
    signVoiceStreamToken({
      callSid: input.callSid,
      clinicId: "clinic_demo",
      channelAccountId: "voice_demo",
    });

  session.receiveTwilioMessage({ event: "connected", protocol: "Call", version: "1.0.0" });
  session.receiveTwilioMessage({
    event: "start",
    streamSid,
    start: {
      streamSid,
      callSid: input.callSid,
      customParameters: {
        stream_token: token,
        clinic_id: "attempted_wrong_clinic",
        channel_account_id: "attempted_wrong_channel",
        recording_consent: input.recordingConsent,
      },
      mediaFormat: {
        encoding: "audio/x-mulaw",
        sampleRate: 8000,
        channels: 1,
      },
    },
  });
  await session.waitForIdle();

  for (const utterance of input.utterances ?? []) {
    session.receiveTwilioMessage({
      event: "media",
      streamSid,
      media: { payload: encodeMockAudioText(utterance) },
    });
    await sleep(100);
  }

  if (input.waitMs) {
    await sleep(input.waitMs);
  }

  if (input.stop !== false) {
    session.receiveTwilioMessage({ event: "stop", streamSid, stop: { callSid: input.callSid } });
  }

  await session.waitForIdle();
  const calls = await readCalls(callStorePath);

  return {
    call: calls.find((storedCall) => storedCall.callSid === input.callSid),
    connection,
    session,
    tools,
  };
}

async function main() {
  const rootDir = path.join(process.cwd(), "apps/voice/data/mock-harness-proof");
  await rm(rootDir, { recursive: true, force: true });

  const happy = await runCall({
    rootDir,
    script: "faq",
    callSid: "CA_MOCK_FAQ",
    utterances: ["Hi, what are your hours?", "Actually, are you open Saturday?"],
    waitMs: 140,
  });
  const noRecording = await runCall({
    rootDir,
    script: "silent",
    callSid: "CA_MOCK_NOT_RECORDED",
    recordingConsent: "not_recorded",
  });
  const badToken = await runCall({
    rootDir,
    script: "silent",
    callSid: "CA_MOCK_BAD_TOKEN",
    token: "bad.token",
  });
  const escalation = await runCall({
    rootDir,
    script: "escalate",
    callSid: "CA_MOCK_ESCALATE",
    utterances: ["Can I increase my dose this week?"],
    waitMs: 160,
  });
  const followup = await runCall({
    rootDir,
    script: "followup",
    callSid: "CA_MOCK_FOLLOWUP",
    utterances: ["Please have someone call me back."],
    waitMs: 160,
  });
  const providerError = await runCall({
    rootDir,
    script: "error",
    callSid: "CA_MOCK_PROVIDER_ERROR",
    utterances: ["Hello?"],
    stop: false,
    waitMs: 80,
  });
  const idleTimeout = await runCall({
    rootDir,
    script: "silent",
    callSid: "CA_MOCK_IDLE_TIMEOUT",
    idleTimeoutMs: 25,
    stop: false,
    waitMs: 60,
  });

  const outboundMedia = happy.connection.sent.filter((message) => message.event === "media");
  const disclosureTranscriptCount =
    happy.call?.transcript.filter((segment) => segment.text.includes("This call may be recorded")).length ?? 0;
  const acceptance = {
    connected: happy.session.context?.callSid === "CA_MOCK_FAQ",
    scopedFromToken: happy.call?.clinicId === "clinic_demo",
    deterministicDisclosure:
      outboundMedia.length > 0 &&
      decodeMockAudioText(outboundMedia[0].media.payload).includes("This call may be recorded") &&
      disclosureTranscriptCount === 1,
    scriptedConversation: outboundMedia.length >= 3,
    bargeInClearWorks: happy.connection.sent.some((message) => message.event === "clear"),
    persistedCallRows:
      Boolean(happy.call) &&
      Boolean(happy.call?.recording?.storageUri) &&
      happy.call!.transcript.length >= 4,
    noProductionTools: happy.tools.calls.every((toolCall) => toolCall.name === "get_faq"),
    mockResponseUnder800Ms:
      (happy.call?.metrics.responseLatencyMs ?? Number.POSITIVE_INFINITY) < ACCEPTANCE_MEDIAN_MS,
    badTokenRejected: badToken.connection.closed && !badToken.call,
    notRecordedSkipsStorage:
      noRecording.call?.recording?.consentState === "not_recorded" &&
      !noRecording.call.recording.storageUri,
    escalationTransfers:
      escalation.call?.disposition === "transferred" &&
      escalation.tools.calls.some((toolCall) => toolCall.name === "escalate_to_staff"),
    followupToolRuns: followup.tools.calls.some((toolCall) => toolCall.name === "leave_for_followup"),
    providerErrorCreatesCallback:
      providerError.call?.disposition === "failed" &&
      providerError.tools.calls.some((toolCall) => toolCall.name === "capture_callback_request"),
    idleTimeoutCreatesCallback:
      idleTimeout.call?.disposition === "failed" &&
      idleTimeout.tools.calls.some((toolCall) => toolCall.name === "capture_callback_request"),
  };
  const summary = {
    harness: "mock-text-audio; live Twilio/provider validation is still pending",
    acceptance,
    metrics: happy.call?.metrics,
    recording: happy.call?.recording,
    transcript: happy.call?.transcript,
  };

  console.log(JSON.stringify(summary, null, 2));

  const failed = Object.entries(acceptance).filter(([, passed]) => !passed);

  if (failed.length > 0) {
    console.error(`Mock voice harness failed: ${failed.map(([name]) => name).join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
