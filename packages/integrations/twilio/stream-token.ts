import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export interface VoiceStreamTokenClaims {
  callSid: string;
  clinicId: string;
  channelAccountId: string;
  exp: number;
  nonce: string;
}

function base64url(value: string | Buffer) {
  return Buffer.from(value)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function decodeBase64url(value: string) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  return Buffer.from(normalized, "base64").toString("utf8");
}

function signingSecret() {
  const secret =
    process.env.VOICE_STREAM_TOKEN_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.TWILIO_AUTH_TOKEN;

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("VOICE_STREAM_TOKEN_SECRET is required in production.");
  }

  return "dev-voice-stream-secret";
}

export function signVoiceStreamToken(
  claims: Omit<VoiceStreamTokenClaims, "exp" | "nonce">,
  ttlSeconds = 180
) {
  const payload: VoiceStreamTokenClaims = {
    ...claims,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    nonce: randomUUID(),
  };
  const encodedPayload = base64url(JSON.stringify(payload));
  const signature = base64url(createHmac("sha256", signingSecret()).update(encodedPayload).digest());

  return `${encodedPayload}.${signature}`;
}

export function verifyVoiceStreamToken(token: string | undefined) {
  if (!token) {
    return { ok: false as const, reason: "missing_token" };
  }

  const [encodedPayload, receivedSignature] = token.split(".");

  if (!encodedPayload || !receivedSignature) {
    return { ok: false as const, reason: "malformed_token" };
  }

  let expectedSignature: string;

  try {
    expectedSignature = base64url(createHmac("sha256", signingSecret()).update(encodedPayload).digest());
  } catch {
    return { ok: false as const, reason: "missing_secret" };
  }
  const expected = Buffer.from(expectedSignature, "utf8");
  const received = Buffer.from(receivedSignature, "utf8");

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return { ok: false as const, reason: "bad_signature" };
  }

  let claims: VoiceStreamTokenClaims;

  try {
    claims = JSON.parse(decodeBase64url(encodedPayload)) as VoiceStreamTokenClaims;
  } catch {
    return { ok: false as const, reason: "bad_payload" };
  }

  if (claims.exp < Math.floor(Date.now() / 1000)) {
    return { ok: false as const, reason: "expired_token" };
  }

  return { ok: true as const, claims };
}
