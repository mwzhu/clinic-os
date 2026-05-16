# AI Receptionist Voice Service

Milestone 1 status: skeleton implemented; live-call acceptance pending.

This service owns the long-lived Twilio Media Stream loop for the AI Receptionist.
The local harness (`npm run voice:mock-proof`) proves the deterministic pieces:

- signed stream token validation
- bad stream-token rejection
- clinic scope injection from the token, not model/Twilio-supplied arguments
- deterministic disclosure playback before conversation
- serialized call/session state handling
- barge-in clear from provider `speech_started`
- escalation, callback fallback, idle timeout, and not-recorded branches
- mock transcript, recording, and call persistence

It is not the live Milestone 1 acceptance gate. The live gate still requires a
non-PHI inbound Twilio call against the selected realtime provider, measured
latency, and vendor/BAA approval before any production PHI flows.

## Local

```bash
npm run voice:dev
npm run voice:mock-proof
```

## Runtime Notes

- Twilio audio is treated as G.711 μ-law at 8 kHz. The call session does not
  decode audio bytes into transcript text; transcript text must come from
  provider transcription events.
- Recording disclosure is sent directly to Twilio from
  `VOICE_DISCLOSURE_AUDIO_G711_ULAW_BASE64`; it is never model-generated. A
  mock payload is allowed only outside production.
- The OpenAI adapter configures `g711_ulaw` input/output audio and server VAD.
- `VOICE_STREAM_TOKEN_SECRET` is required in production. Development can fall
  back to the local dev secret.
- Generated mock recordings and call-store files live under `apps/voice/data`
  and are intentionally gitignored.
