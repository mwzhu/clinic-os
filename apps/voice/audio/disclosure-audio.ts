import type { RealtimeOutputAudio } from "../../../packages/ai/providers/realtime.ts";

export const DISCLOSURE_TEXT =
  "Thanks for calling Vital Health and Wellness. This is the AI front desk assistant. This call may be recorded for quality and documentation. How can I help?";

export interface DisclosureAudioAsset {
  audio: RealtimeOutputAudio;
  text: string;
  source: "env_prerendered" | "dev_mock";
}

export function loadDisclosureAudioAsset(): DisclosureAudioAsset {
  const payload = process.env.VOICE_DISCLOSURE_AUDIO_G711_ULAW_BASE64;

  if (payload) {
    return {
      audio: {
        encoding: "g711_ulaw",
        sampleRate: 8000,
        payload,
      },
      text: process.env.VOICE_DISCLOSURE_TEXT || DISCLOSURE_TEXT,
      source: "env_prerendered",
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("VOICE_DISCLOSURE_AUDIO_G711_ULAW_BASE64 is required in production.");
  }

  return {
    audio: {
      encoding: "g711_ulaw",
      sampleRate: 8000,
      payload: Buffer.from(DISCLOSURE_TEXT, "utf8").toString("base64"),
    },
    text: DISCLOSURE_TEXT,
    source: "dev_mock",
  };
}
