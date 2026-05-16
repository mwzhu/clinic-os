# AI Receptionist Milestone 0 Checklist

Date: 2026-05-16

## Acceptance

- [x] Decision memo picks one realtime model target.
- [x] Decision memo covers OpenAI Realtime, Azure OpenAI Realtime, and Vertex Gemini Live.
- [x] Decision memo compares latency posture, barge-in, function calling, BAA path, ergonomics, and cost/operational drag.
- [x] Throwaway proof demonstrates a call can connect.
- [x] Throwaway proof demonstrates a conversational response.
- [x] Throwaway proof demonstrates a stub `get_faq` tool round-trip.
- [x] Throwaway proof demonstrates barge-in clearing.
- [x] Throwaway proof reports median response latency and checks the `< 800 ms` acceptance target.

## Out Of Scope For Milestone 0

- Live PHI processing.
- Real Twilio number provisioning.
- Real vendor WebSocket credentials.
- Production `apps/voice` service layout.
- Audio transcoding implementation beyond payload-shape placeholders.

## Commands

```bash
npm run spike:ai-receptionist
```

Expected result: the command prints a JSON summary with all acceptance flags set to `true`.

## Handoff To Milestone 1

- Move the provider-neutral session shape into `apps/voice/speech`.
- Move deterministic call-state ownership into `apps/voice/call-session.ts`.
- Keep `get_faq` as the first tool in the real `packages/ai` registry.
- Add real audio transcoding at the bridge boundary: Twilio mulaw/8000 in both directions; vendor-specific PCM conversion only inside codec adapters.
