import type {
  RealtimeInputAudio,
  RealtimeOutputAudio,
} from "../../packages/ai/providers/realtime.ts";

export type CallState =
  | "idle"
  | "connected"
  | "greeting"
  | "identifying"
  | "conversing"
  | "tool_pending"
  | "transferring"
  | "wrapping_up"
  | "ended";

export interface CallContext {
  callSid: string;
  streamSid: string;
  clinicId: string;
  channelAccountId: string;
  startedAt: string;
  consentState: "disclosed_recording" | "not_recorded";
}

export interface TwilioStartMessage {
  event: "start";
  streamSid: string;
  start: {
    streamSid: string;
    callSid: string;
    tracks?: string[];
    customParameters?: Record<string, string | undefined>;
    mediaFormat?: {
      encoding?: string;
      sampleRate?: number;
      channels?: number;
    };
  };
}

export interface TwilioMediaMessage {
  event: "media";
  streamSid: string;
  media: {
    payload: string;
    track?: string;
    chunk?: string;
    timestamp?: string;
  };
}

export interface TwilioStopMessage {
  event: "stop";
  streamSid: string;
  stop?: { callSid?: string };
}

export type TwilioInboundMessage =
  | { event: "connected"; protocol?: string; version?: string }
  | TwilioStartMessage
  | TwilioMediaMessage
  | { event: "mark"; streamSid: string; mark?: { name?: string } }
  | TwilioStopMessage;

export type TwilioOutboundMessage =
  | TwilioMediaMessage
  | { event: "clear"; streamSid: string }
  | { event: "mark"; streamSid: string; mark: { name: string } };

export interface TwilioConnection {
  send(message: TwilioOutboundMessage): void;
  close?(): void;
}

export interface TranscriptSegment {
  speaker: "ai" | "caller" | "staff";
  text: string;
  atSecond: number;
  toolCall?: string;
}

export interface CallSessionMetrics {
  firstInboundAt?: number;
  firstOutboundAt?: number;
  firstResponseAfterInboundAt?: number;
  toolLatenciesMs: number[];
  clearEvents: number;
}

export interface AudioCodec {
  toProviderAudio(message: TwilioMediaMessage): RealtimeInputAudio;
  toTwilioPayload(audio: RealtimeOutputAudio): string;
}
