import { EventEmitter } from "node:events";
import type {
  RealtimeInputAudio,
  RealtimeOutputAudio,
  RealtimeProvider,
  RealtimeProviderEvent,
  RealtimeProviderSession,
  RealtimeSessionConfig,
} from "./realtime.ts";

function encodePayload(text: string) {
  return Buffer.from(text, "utf8").toString("base64");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockRealtimeProvider implements RealtimeProvider {
  createSession() {
    return new MockRealtimeProviderSession();
  }
}

export class MockRealtimeProviderSession implements RealtimeProviderSession {
  private readonly events = new EventEmitter();
  private receivedAudioFrames = 0;
  private configured = false;

  async configure(config: RealtimeSessionConfig) {
    this.configured = true;
    this.emit({ type: "session.created", model: config.model });
  }

  async createResponse(instructions?: string) {
    await sleep(5);
    this.emitAudio(instructions || "Thanks for calling. How can I help?");
    this.emit({ type: "response.audio_transcript.done", transcript: instructions || "" });
    this.emit({ type: "response.done" });
  }

  async appendInputAudio(audio: RealtimeInputAudio) {
    if (!this.configured) {
      this.emit({ type: "error", message: "Realtime session was not configured before audio." });
      return;
    }

    this.receivedAudioFrames += 1;

    const transcript = Buffer.from(audio.payload, "base64").toString("utf8");
    if (transcript.trim()) {
      this.emit({ type: "conversation.item.input_audio_transcription.completed", transcript });
    }

    if (this.receivedAudioFrames > 1) {
      this.emit({ type: "input_audio_buffer.speech_started" });
      return;
    }

    void this.emitScriptedFaqFlow();
  }

  async submitToolOutput(_callId: string, output: unknown) {
    const answer =
      typeof output === "object" && output && "answer" in output
        ? String(output.answer)
        : "I found that information for you.";

    await sleep(25);
    this.emitAudio(answer);
    this.emit({ type: "response.audio_transcript.done", transcript: answer });
    this.emit({ type: "response.done" });
  }

  close() {
    this.emit({ type: "session.closed" });
  }

  onEvent(listener: (event: RealtimeProviderEvent) => void) {
    this.events.on("event", listener);
  }

  private emit(event: RealtimeProviderEvent) {
    this.events.emit("event", event);
  }

  private emitAudio(text: string) {
    const audio: RealtimeOutputAudio = {
      encoding: "g711_ulaw",
      sampleRate: 8000,
      payload: encodePayload(text),
    };
    this.emit({ type: "response.audio.delta", audio });
  }

  private async emitScriptedFaqFlow() {
    await sleep(90);
    this.emitAudio("Let me check that for you.");
    this.emit({ type: "response.audio_transcript.done", transcript: "Let me check that for you." });

    await sleep(35);
    this.emit({
      type: "response.function_call_arguments.done",
      call_id: "call_get_faq_1",
      name: "get_faq",
      arguments: JSON.stringify({ topic: "hours" }),
    });
  }
}
