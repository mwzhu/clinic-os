import type { RealtimeOutputAudio } from "../../../packages/ai/providers/realtime.ts";
import type { AudioCodec, TwilioMediaMessage } from "../types.ts";

export class TwilioMulawCodec implements AudioCodec {
  toProviderAudio(message: TwilioMediaMessage) {
    return {
      encoding: "g711_ulaw" as const,
      sampleRate: 8000,
      payload: message.media.payload,
    };
  }

  toTwilioPayload(audio: RealtimeOutputAudio) {
    if (audio.encoding !== "g711_ulaw" || audio.sampleRate !== 8000) {
      throw new Error(`Twilio media requires g711_ulaw/8000 audio, got ${audio.encoding}/${audio.sampleRate}.`);
    }

    return audio.payload;
  }
}
