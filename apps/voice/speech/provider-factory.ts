import { MockRealtimeProvider } from "../../../packages/ai/providers/mock-realtime.ts";
import { OpenAIRealtimeProvider } from "../../../packages/ai/providers/openai-realtime.ts";
import type { RealtimeProvider } from "../../../packages/ai/providers/realtime.ts";

export function createRealtimeProvider(): RealtimeProvider {
  if (process.env.REALTIME_PROVIDER === "openai") {
    return new OpenAIRealtimeProvider();
  }

  return new MockRealtimeProvider();
}
