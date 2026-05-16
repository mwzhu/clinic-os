export interface RealtimeToolSchema {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface RealtimeSessionConfig {
  model: string;
  voice: string;
  instructions: string;
  tools: RealtimeToolSchema[];
  inputAudioFormat: "g711_ulaw" | "pcm16";
  outputAudioFormat: "g711_ulaw" | "pcm16";
}

export interface RealtimeInputAudio {
  encoding: "g711_ulaw" | "pcm16";
  sampleRate: number;
  payload: string;
}

export interface RealtimeOutputAudio {
  encoding: "g711_ulaw" | "pcm16";
  sampleRate: number;
  payload: string;
}

export type RealtimeProviderEvent =
  | { type: "session.created"; model: string }
  | { type: "input_audio_buffer.speech_started" }
  | { type: "conversation.item.input_audio_transcription.completed"; transcript: string }
  | { type: "response.audio_transcript.done"; transcript: string }
  | { type: "response.audio.delta"; audio: RealtimeOutputAudio }
  | {
      type: "response.function_call_arguments.done";
      call_id: string;
      name: string;
      arguments: string;
    }
  | { type: "response.done" }
  | { type: "session.closed" }
  | { type: "error"; message: string };

export interface RealtimeProviderSession {
  configure(config: RealtimeSessionConfig): Promise<void>;
  createResponse(instructions?: string): Promise<void>;
  appendInputAudio(audio: RealtimeInputAudio): Promise<void>;
  submitToolOutput(callId: string, output: unknown): Promise<void>;
  close(): Promise<void> | void;
  onEvent(listener: (event: RealtimeProviderEvent) => void): void;
}

export interface RealtimeProvider {
  createSession(): RealtimeProviderSession;
}
