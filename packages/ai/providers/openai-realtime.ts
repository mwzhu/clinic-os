import type {
  RealtimeInputAudio,
  RealtimeProvider,
  RealtimeProviderEvent,
  RealtimeProviderSession,
  RealtimeSessionConfig,
} from "./realtime.ts";

type EventListener = (event: RealtimeProviderEvent) => void;
type NodeWebSocketConstructor = new (
  url: string,
  protocols?: string | string[],
  options?: { headers?: Record<string, string> }
) => WebSocket;

export class OpenAIRealtimeProvider implements RealtimeProvider {
  createSession() {
    return new OpenAIRealtimeProviderSession({
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_REALTIME_MODEL || "gpt-realtime",
    });
  }
}

export class OpenAIRealtimeProviderSession implements RealtimeProviderSession {
  private readonly listeners = new Set<EventListener>();
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private socket: WebSocket | null = null;

  constructor(config: { apiKey: string | undefined; model: string }) {
    this.apiKey = config.apiKey;
    this.model = config.model;
  }

  async configure(config: RealtimeSessionConfig) {
    if (!this.apiKey) {
      this.emit({ type: "error", message: "OPENAI_API_KEY is required for OpenAI Realtime." });
      return;
    }

    const url = `wss://api.openai.com/v1/realtime?model=${encodeURIComponent(this.model)}`;
    const WebSocketCtor = WebSocket as unknown as NodeWebSocketConstructor;
    this.socket = new WebSocketCtor(url, [], {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "OpenAI-Beta": "realtime=v1",
      },
    });

    await new Promise<void>((resolve, reject) => {
      if (!this.socket) {
        reject(new Error("Realtime socket did not initialize."));
        return;
      }

      const timeout = setTimeout(() => reject(new Error("Realtime socket connect timeout.")), 8000);

      this.socket.addEventListener("open", () => {
        clearTimeout(timeout);
        this.send({
          type: "session.update",
          session: {
            instructions: config.instructions,
            voice: config.voice,
            input_audio_format: config.inputAudioFormat,
            output_audio_format: config.outputAudioFormat,
            input_audio_transcription: {
              model: process.env.OPENAI_REALTIME_TRANSCRIPTION_MODEL || "gpt-4o-mini-transcribe",
              language: "en",
            },
            turn_detection: {
              type: "server_vad",
              threshold: 0.5,
              prefix_padding_ms: 300,
              silence_duration_ms: 500,
              create_response: true,
              interrupt_response: true,
            },
            tools: config.tools.map((tool) => ({
              type: "function",
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters,
            })),
          },
        });
        this.emit({ type: "session.created", model: this.model });
        resolve();
      });

      this.socket.addEventListener("message", (message) => {
        this.translateProviderEvent(String(message.data));
      });
      this.socket.addEventListener("error", () => {
        this.emit({ type: "error", message: "OpenAI Realtime socket error." });
      });
      this.socket.addEventListener("close", () => {
        this.emit({ type: "session.closed" });
      });
    });
  }

  async createResponse(instructions?: string) {
    this.send({
      type: "response.create",
      response: instructions ? { instructions } : undefined,
    });
  }

  async appendInputAudio(audio: RealtimeInputAudio) {
    this.send({
      type: "input_audio_buffer.append",
      audio: audio.payload,
    });
  }

  async submitToolOutput(callId: string, output: unknown) {
    this.send({
      type: "conversation.item.create",
      item: {
        type: "function_call_output",
        call_id: callId,
        output: JSON.stringify(output),
      },
    });
    this.send({ type: "response.create" });
  }

  close() {
    this.socket?.close();
    this.socket = null;
  }

  onEvent(listener: EventListener) {
    this.listeners.add(listener);
  }

  private send(payload: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(payload));
    }
  }

  private emit(event: RealtimeProviderEvent) {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  private translateProviderEvent(raw: string) {
    const event = JSON.parse(raw) as Record<string, unknown>;

    if (event.type === "response.audio.delta" && typeof event.delta === "string") {
      this.emit({
        type: "response.audio.delta",
        audio: {
          encoding: "g711_ulaw",
          sampleRate: 8000,
          payload: event.delta,
        },
      });
      return;
    }

    if (
      event.type === "conversation.item.input_audio_transcription.completed" &&
      typeof event.transcript === "string"
    ) {
      this.emit({
        type: "conversation.item.input_audio_transcription.completed",
        transcript: event.transcript,
      });
      return;
    }

    if (event.type === "response.audio_transcript.done" && typeof event.transcript === "string") {
      this.emit({ type: "response.audio_transcript.done", transcript: event.transcript });
      return;
    }

    if (
      event.type === "response.function_call_arguments.done" &&
      typeof event.call_id === "string" &&
      typeof event.name === "string" &&
      typeof event.arguments === "string"
    ) {
      this.emit({
        type: "response.function_call_arguments.done",
        call_id: event.call_id,
        name: event.name,
        arguments: event.arguments,
      });
      return;
    }

    if (event.type === "input_audio_buffer.speech_started") {
      this.emit({ type: "input_audio_buffer.speech_started" });
      return;
    }

    if (event.type === "response.done") {
      this.emit({ type: "response.done" });
    }
  }
}
