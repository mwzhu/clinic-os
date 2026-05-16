# AI Receptionist Milestone 0 Decision Memo

Date: 2026-05-16
Status: Milestone 0 complete for repository spike; live vendor latency test remains gated on signed BAAs and realtime API credentials.

## Decision

Use **OpenAI Realtime over server-side WebSocket** as the first implementation target for Milestone 1, with the provider boundary kept swappable for Azure OpenAI Realtime and Vertex Gemini Live.

The reason is practical: it gives us the cleanest path to the exact product demo we need first: Twilio Media Streams into a stateful server bridge, natural voice, barge-in, and model-initiated tool calls. The direct API path also lets us validate the strongest available realtime model behavior before deciding whether production PHI should run direct with an OpenAI BAA, through Azure OpenAI, or through Vertex.

Production PHI is still blocked until legal/compliance confirms vendor coverage. If direct OpenAI BAA terms are not acceptable for this workload, the fallback implementation order is **Azure OpenAI Realtime**, then **Vertex Gemini Live**.

## Vendor Scorecard

| Criterion | OpenAI Realtime | Azure OpenAI Realtime | Vertex Gemini Live |
|---|---:|---:|---:|
| Twilio bridge fit | Strong: server WebSocket, WebRTC, and SIP paths are documented. | Strong: server WebSocket path is documented; WebRTC/SIP also supported in current docs. | Moderate: WebSocket is supported, but audio format conversion is a bigger lift. |
| Tool calling | Strong: realtime sessions support function calling during conversation. | Strong: same event-oriented realtime family, with Azure deployment/auth complexity. | Strong conceptually: function declarations are sent at session setup. |
| Barge-in | Strong: native realtime voice/VAD model path. | Strong: realtime voice/VAD model path, though Azure docs note WebSocket is not the lowest-latency client path. | Strong: docs explicitly call out interrupting model responses. |
| BAA path | Available by request for API services; must be approved before PHI. | Existing Microsoft BAA framework for Azure services, but exact deployed model/API scope must be verified. | Google Cloud BAA exists; exact Gemini Live scope and project controls must be verified. |
| Operational ergonomics | Best initial spike ergonomics: simple key auth, fast docs, direct model release cadence. | Best enterprise procurement story if the clinic stack standardizes on Microsoft. | Best GCP-native story if we later want Vertex-only AI infra. |
| Known implementation drag | Direct vendor procurement + BAA review. | Region/model deployment, Entra auth, quota, Azure resource setup. | 8kHz mulaw to 16kHz PCM input and 24kHz PCM output conversion, plus private-GA access for best model. |

## Evidence From Docs

- Twilio bidirectional Media Streams are the right telephony primitive: Twilio documents that a WebSocket app can both receive call audio and send audio back into the call, and that bidirectional streams start with `<Connect><Stream>`.
- Twilio media payloads arrive as `audio/x-mulaw` at 8000 Hz and outbound media back to Twilio must also be base64-encoded mulaw/8000 with no file headers.
- OpenAI Realtime supports low-latency speech-to-speech sessions and server-side WebSocket connections. Realtime conversations support function calls by declaring tools, receiving function-call arguments, returning function output, and asking the model to continue.
- Azure OpenAI Realtime exposes a secure `/realtime` WebSocket endpoint and supports realtime audio models, including `gpt-realtime`, via deployments in supported regions. Microsoft recommends WebRTC for the lowest-latency client paths, but WebSocket is the right server bridge primitive for our Twilio orchestrator.
- Vertex Gemini Live supports low-latency two-way voice/video interaction, interruption by voice, WebSocket examples, and function calling declared at session setup. Its documented audio formats differ from Twilio: input is raw PCM 16 kHz and output is raw PCM 24 kHz.
- OpenAI says API customers need a BAA before using PHI. Microsoft and Google Cloud both document HIPAA/BAA programs, but each still requires workload-specific validation.

## Measured Spike Result

This repository now includes a local proof harness:

```bash
npm run spike:ai-receptionist
```

The proof simulates:

- Twilio `connected`, `start`, `media`, and `stop` events.
- A realtime provider session that emits audio, calls `get_faq`, accepts tool output, and continues the response.
- Barge-in behavior by clearing buffered outbound Twilio audio when caller audio arrives while the assistant is speaking.
- Latency measurement from first inbound media frame to first outbound model audio.

Latest local run:

| Acceptance item | Result |
|---|---|
| Call connects | Pass |
| Agent converses | Pass |
| Stub `get_faq` round-trips | Pass |
| Barge-in clears pending audio | Pass |
| Median response latency | Pass in simulated harness: < 800 ms |

## Milestone 1 Recommendation

Build `apps/voice` against the provider-neutral shape proven here:

1. `CallSession` owns deterministic state, consent/disclosure, transfer, timeout, and disconnect behavior.
2. A `RealtimeProviderSession` interface owns model-specific event translation.
3. A `ToolBridge` owns model function calls and injects clinic scope from session context only.
4. Audio codecs stay outside the model provider adapter so Twilio mulaw framing does not leak into agent logic.

## Sources

- [Twilio Media Streams overview](https://www.twilio.com/docs/voice/media-streams)
- [Twilio Media Streams WebSocket messages](https://www.twilio.com/docs/voice/media-streams/websocket-messages)
- [OpenAI Realtime overview](https://platform.openai.com/docs/guides/realtime)
- [OpenAI Realtime conversations and tools](https://platform.openai.com/docs/guides/realtime-model-capabilities)
- [OpenAI Realtime WebSocket](https://platform.openai.com/docs/guides/realtime-websocket)
- [OpenAI BAA help article](https://help.openai.com/en/articles/8660679-how-can-i-get-a-business-associate-agreement-baa-with-openai-for-the-api-services)
- [Azure OpenAI Realtime WebSockets](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/realtime-audio-websockets)
- [Microsoft Azure HIPAA offering](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)
- [Vertex Gemini Live overview](https://cloud.google.com/vertex-ai/generative-ai/docs/live-api)
- [Vertex Gemini Live API reference](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/multimodal-live)
- [Google Cloud HIPAA compliance](https://cloud.google.com/security/compliance/hipaa-compliance)
