import { createHash } from "node:crypto";
import http from "node:http";
import type { Duplex } from "node:stream";

import { TwilioMulawCodec } from "./audio/twilio-codec.ts";
import { CallSession } from "./call-session.ts";
import { createRealtimeProvider } from "./speech/provider-factory.ts";
import { ToolBridge } from "./tool-bridge.ts";
import type { TwilioConnection, TwilioInboundMessage, TwilioOutboundMessage } from "./types.ts";

const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

class RawWebSocketConnection implements TwilioConnection {
  private buffer = Buffer.alloc(0);
  private readonly socket: Duplex;
  private readonly onMessage: (message: TwilioInboundMessage) => void;

  constructor(socket: Duplex, onMessage: (message: TwilioInboundMessage) => void) {
    this.socket = socket;
    this.onMessage = onMessage;
    this.socket.on("data", (chunk) => this.read(chunk));
  }

  send(message: TwilioOutboundMessage) {
    this.socket.write(encodeFrame(JSON.stringify(message)));
  }

  close() {
    this.socket.end();
  }

  private read(chunk: Buffer) {
    try {
      this.buffer = Buffer.concat([this.buffer, chunk]);

      while (this.buffer.length >= 2) {
        const parsed = decodeFrame(this.buffer);

        if (!parsed) {
          return;
        }

        this.buffer = this.buffer.subarray(parsed.consumed);

        if (parsed.opcode === 0x8) {
          this.close();
          return;
        }

        if (parsed.opcode === 0x9) {
          this.socket.write(encodeControlFrame(0x8a, parsed.payload));
          continue;
        }

        if (parsed.opcode === 0x1) {
          this.onMessage(JSON.parse(parsed.payload.toString("utf8")) as TwilioInboundMessage);
        }
      }
    } catch {
      this.close();
    }
  }
}

function encodeFrame(text: string) {
  const payload = Buffer.from(text, "utf8");
  const header =
    payload.length < 126
      ? Buffer.from([0x81, payload.length])
      : Buffer.from([0x81, 126, payload.length >> 8, payload.length & 0xff]);

  return Buffer.concat([header, payload]);
}

function encodeControlFrame(opcode: number, payload: Buffer) {
  return Buffer.concat([Buffer.from([opcode, payload.length]), payload]);
}

function decodeFrame(buffer: Buffer) {
  const first = buffer[0];
  const second = buffer[1];
  const opcode = first & 0x0f;
  const masked = (second & 0x80) === 0x80;
  let length = second & 0x7f;
  let offset = 2;

  if (length === 126) {
    if (buffer.length < offset + 2) {
      return null;
    }
    length = buffer.readUInt16BE(offset);
    offset += 2;
  } else if (length === 127) {
    if (buffer.length < offset + 8) {
      return null;
    }
    const largeLength = buffer.readBigUInt64BE(offset);
    if (largeLength > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new Error("WebSocket frame is too large.");
    }
    length = Number(largeLength);
    offset += 8;
  }

  const maskOffset = offset;
  const payloadOffset = masked ? offset + 4 : offset;
  const total = payloadOffset + length;

  if (buffer.length < total) {
    return null;
  }

  const payload = Buffer.from(buffer.subarray(payloadOffset, total));

  if (masked) {
    const mask = buffer.subarray(maskOffset, maskOffset + 4);
    for (let index = 0; index < payload.length; index += 1) {
      payload[index] ^= mask[index % 4];
    }
  }

  return { opcode, payload, consumed: total };
}

function acceptWebSocket(socket: Duplex, key: string) {
  const accept = createHash("sha1")
    .update(`${key}${WS_GUID}`)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${accept}`,
      "\r\n",
    ].join("\r\n")
  );
}

export function createVoiceServer() {
  const provider = createRealtimeProvider();

  const server = http.createServer((_request, response) => {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ ok: true, service: "ai-receptionist-voice" }));
  });

  server.on("upgrade", (request, socket) => {
    if (request.url !== "/twilio-media") {
      socket.destroy();
      return;
    }

    const key = request.headers["sec-websocket-key"];

    if (typeof key !== "string") {
      socket.destroy();
      return;
    }

    acceptWebSocket(socket, key);

    let session: CallSession | null = null;
    const connection = new RawWebSocketConnection(socket, (message) => {
      if (!session) {
        session = new CallSession({
          connection,
          realtime: provider.createSession(),
          tools: new ToolBridge(),
          codec: new TwilioMulawCodec(),
        });
      }

      session.receiveTwilioMessage(message);
    });

    socket.on("close", () => {
      void session?.endCall("completed");
    });
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 3001);
  createVoiceServer().listen(port, () => {
    console.log(`AI receptionist voice service listening on ws://localhost:${port}/twilio-media`);
  });
}
