function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export interface VoiceStreamTwimlInput {
  streamUrl: string;
  clinicId: string;
  channelAccountId: string;
  callSid: string;
  token: string;
}

export function buildVoiceStreamTwiml(input: VoiceStreamTwimlInput) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<Response>",
    "  <Connect>",
    `    <Stream url="${escapeXml(input.streamUrl)}">`,
    `      <Parameter name="clinic_id" value="${escapeXml(input.clinicId)}" />`,
    `      <Parameter name="channel_account_id" value="${escapeXml(input.channelAccountId)}" />`,
    `      <Parameter name="call_sid" value="${escapeXml(input.callSid)}" />`,
    `      <Parameter name="stream_token" value="${escapeXml(input.token)}" />`,
    "    </Stream>",
    "  </Connect>",
    "</Response>",
  ].join("\n");
}
