import type { NextRequest } from "next/server";

import { verifyTwilioSignature } from "@/packages/integrations/twilio/signature";
import { signVoiceStreamToken } from "@/packages/integrations/twilio/stream-token";
import { buildVoiceStreamTwiml } from "@/packages/integrations/twilio/twiml";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function derivePublicUrl(request: NextRequest) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");

  if (forwardedHost) {
    return `${forwardedProto ?? "https"}://${forwardedHost}${request.nextUrl.pathname}`;
  }

  return request.url;
}

function deriveStreamUrl(request: NextRequest) {
  if (process.env.VOICE_STREAM_URL) {
    return process.env.VOICE_STREAM_URL;
  }

  const host =
    process.env.VOICE_STREAM_HOST ||
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "localhost:3001";
  const proto = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "ws" : "wss";

  return `${proto}://${host}/twilio-media`;
}

function resolveChannelAccount(toNumber: string | null) {
  const configuredAccounts = process.env.VOICE_CHANNEL_ACCOUNTS_JSON;

  if (configuredAccounts && toNumber) {
    let match: { clinicId: string; channelAccountId: string } | undefined;

    try {
      const accounts = JSON.parse(configuredAccounts) as Record<
        string,
        { clinicId: string; channelAccountId: string }
      >;
      match = accounts[toNumber];
    } catch {
      match = undefined;
    }

    if (match) {
      return { ...match, toNumber };
    }
  }

  return {
    clinicId: process.env.DEMO_CLINIC_ID || "clinic_demo",
    channelAccountId: process.env.DEMO_VOICE_CHANNEL_ACCOUNT_ID || "voice_demo",
    toNumber: toNumber || "unknown",
  };
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const form = new URLSearchParams(body);
  const publicUrl = process.env.TWILIO_VOICE_WEBHOOK_URL || derivePublicUrl(request);
  const isVerified = verifyTwilioSignature({
    url: publicUrl,
    form,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    signature: request.headers.get("x-twilio-signature"),
    allowMissingToken: process.env.NODE_ENV !== "production",
  });

  if (!isVerified) {
    return new Response("Invalid Twilio signature", { status: 403 });
  }

  const callSid = form.get("CallSid") || `dev_${Date.now()}`;
  const channel = resolveChannelAccount(form.get("To"));
  let token: string;

  try {
    token = signVoiceStreamToken({
      callSid,
      clinicId: channel.clinicId,
      channelAccountId: channel.channelAccountId,
    });
  } catch {
    return new Response("Voice stream token secret is not configured", { status: 500 });
  }

  const twiml = buildVoiceStreamTwiml({
    streamUrl: deriveStreamUrl(request),
    clinicId: channel.clinicId,
    channelAccountId: channel.channelAccountId,
    callSid,
    token,
  });

  return new Response(twiml, {
    status: 200,
    headers: {
      "content-type": "text/xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
