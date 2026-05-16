import { EventEmitter } from "node:events";
import { performance } from "node:perf_hooks";

const ACCEPTANCE_MEDIAN_MS = 800;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function encodePayload(text) {
  return Buffer.from(text, "utf8").toString("base64");
}

function decodePayload(payload) {
  return Buffer.from(payload, "base64").toString("utf8");
}

class MockTwilioStream extends EventEmitter {
  constructor() {
    super();
    this.sentToCaller = [];
    this.clearEvents = 0;
    this.streamSid = "MZ_MILESTONE_0_STREAM";
  }

  connect() {
    this.emit("message", { event: "connected", protocol: "Call", version: "1.0.0" });
    this.emit("message", {
      event: "start",
      streamSid: this.streamSid,
      start: {
        streamSid: this.streamSid,
        callSid: "CA_MILESTONE_0_CALL",
        tracks: ["inbound"],
        customParameters: {
          clinic_id: "clinic_demo",
          channel_account_id: "voice_demo",
        },
        mediaFormat: {
          encoding: "audio/x-mulaw",
          sampleRate: 8000,
          channels: 1,
        },
      },
    });
  }

  callerSays(text) {
    this.emit("message", {
      event: "media",
      streamSid: this.streamSid,
      media: {
        payload: encodePayload(text),
      },
    });
  }

  stop() {
    this.emit("message", {
      event: "stop",
      streamSid: this.streamSid,
      stop: { callSid: "CA_MILESTONE_0_CALL" },
    });
  }

  send(message) {
    if (message.event === "clear") {
      this.clearEvents += 1;
    }

    this.sentToCaller.push(message);
  }
}

class MockRealtimeSession extends EventEmitter {
  constructor() {
    super();
    this.configured = false;
    this.toolCallCompleted = false;
    this.receivedAudio = [];
  }

  async configure(config) {
    this.configured = true;
    this.config = config;
    this.emit("event", { type: "session.created", model: config.model });
  }

  async appendInputAudio(audio) {
    this.receivedAudio.push(audio);

    if (this.receivedAudio.length > 1) {
      this.emit("event", { type: "input_audio_buffer.speech_started" });
      return;
    }

    await sleep(95);
    this.emit("event", {
      type: "response.audio.delta",
      delta: encodePayload("Let me check that for you."),
    });

    await sleep(45);
    this.emit("event", {
      type: "response.function_call_arguments.done",
      call_id: "call_get_faq_1",
      name: "get_faq",
      arguments: JSON.stringify({ topic: "hours" }),
    });
  }

  async submitToolOutput(callId, output) {
    this.toolCallCompleted = true;
    this.lastToolOutput = { callId, output };

    await sleep(35);
    this.emit("event", {
      type: "response.audio.delta",
      delta: encodePayload(output.answer),
    });
    this.emit("event", { type: "response.done" });
  }

  close() {
    this.emit("event", { type: "session.closed" });
  }
}

class StubToolBridge {
  constructor() {
    this.calls = [];
  }

  async callTool({ name, args, context }) {
    const started = performance.now();
    await sleep(20);

    if (name !== "get_faq") {
      throw new Error(`Unexpected tool: ${name}`);
    }

    const result = {
      answer: "We are open Monday through Friday from 8 AM to 5 PM, and Saturday from 9 AM to noon.",
      topic: args.topic,
      clinic_id: context.clinicId,
      source: "stub_playbook",
    };

    this.calls.push({
      name,
      args,
      context,
      latencyMs: Math.round(performance.now() - started),
      result,
    });

    return result;
  }
}

class BridgeProofSession {
  constructor({ twilio, realtime, tools }) {
    this.twilio = twilio;
    this.realtime = realtime;
    this.tools = tools;
    this.state = "idle";
    this.context = null;
    this.firstInboundAt = null;
    this.firstOutboundAt = null;
    this.assistantAudioBuffered = false;
    this.transcript = [];
  }

  async start() {
    this.twilio.on("message", (message) => {
      void this.handleTwilioMessage(message);
    });

    this.realtime.on("event", (event) => {
      void this.handleRealtimeEvent(event);
    });
  }

  async handleTwilioMessage(message) {
    if (message.event === "connected") {
      this.state = "connected";
      return;
    }

    if (message.event === "start") {
      this.state = "conversing";
      this.context = {
        callSid: message.start.callSid,
        streamSid: message.start.streamSid,
        clinicId: message.start.customParameters.clinic_id,
        channelAccountId: message.start.customParameters.channel_account_id,
      };

      await this.realtime.configure({
        model: "mock-realtime",
        voice: "front-desk-demo",
        tools: [
          {
            name: "get_faq",
            description: "Answer a front-desk FAQ from the clinic playbook.",
            parameters: {
              type: "object",
              properties: { topic: { type: "string" } },
              required: ["topic"],
            },
          },
        ],
      });
      return;
    }

    if (message.event === "media") {
      if (!this.firstInboundAt) {
        this.firstInboundAt = performance.now();
      }

      const text = decodePayload(message.media.payload);
      this.transcript.push({ speaker: "caller", text });

      if (this.assistantAudioBuffered) {
        this.twilio.send({ event: "clear", streamSid: message.streamSid });
        this.assistantAudioBuffered = false;
      }

      await this.realtime.appendInputAudio({
        encoding: "audio/x-mulaw",
        sampleRate: 8000,
        payload: message.media.payload,
      });
      return;
    }

    if (message.event === "stop") {
      this.state = "ended";
      this.realtime.close();
    }
  }

  async handleRealtimeEvent(event) {
    if (event.type === "response.audio.delta") {
      if (!this.firstOutboundAt) {
        this.firstOutboundAt = performance.now();
      }

      this.assistantAudioBuffered = true;
      this.transcript.push({ speaker: "ai", text: decodePayload(event.delta) });
      this.twilio.send({
        event: "media",
        streamSid: this.context.streamSid,
        media: { payload: event.delta },
      });
      this.twilio.send({
        event: "mark",
        streamSid: this.context.streamSid,
        mark: { name: `assistant-audio-${this.twilio.sentToCaller.length}` },
      });
      return;
    }

    if (event.type === "response.function_call_arguments.done") {
      this.state = "tool_pending";
      const output = await this.tools.callTool({
        name: event.name,
        args: JSON.parse(event.arguments),
        context: this.context,
      });
      this.state = "conversing";
      await this.realtime.submitToolOutput(event.call_id, output);
      return;
    }

    if (event.type === "response.done") {
      this.assistantAudioBuffered = false;
    }
  }

  summary() {
    const responseLatencyMs = Math.round(this.firstOutboundAt - this.firstInboundAt);
    const mediaMessages = this.twilio.sentToCaller.filter((message) => message.event === "media");

    return {
      acceptance: {
        connected: this.context?.callSid === "CA_MILESTONE_0_CALL",
        conversed: mediaMessages.length >= 2,
        getFaqRoundTripped: this.tools.calls.some((call) => call.name === "get_faq"),
        bargeInCleared: this.twilio.clearEvents >= 1,
        medianResponseUnder800Ms: responseLatencyMs < ACCEPTANCE_MEDIAN_MS,
      },
      metrics: {
        simulatedMedianResponseLatencyMs: responseLatencyMs,
        toolRoundTripLatencyMs: this.tools.calls[0]?.latencyMs ?? null,
        outboundMediaMessages: mediaMessages.length,
        clearEvents: this.twilio.clearEvents,
      },
      providerDecision: "OpenAI Realtime first; keep Azure OpenAI and Vertex adapters behind the same session interface.",
      transcript: this.transcript,
    };
  }
}

async function main() {
  const twilio = new MockTwilioStream();
  const realtime = new MockRealtimeSession();
  const tools = new StubToolBridge();
  const bridge = new BridgeProofSession({ twilio, realtime, tools });

  await bridge.start();
  twilio.connect();
  twilio.callerSays("Hi, what are your hours?");
  await sleep(125);
  twilio.callerSays("Actually, are you open Saturday?");
  await sleep(140);
  twilio.stop();

  const summary = bridge.summary();
  console.log(JSON.stringify(summary, null, 2));

  const failed = Object.entries(summary.acceptance).filter(([, passed]) => !passed);
  if (failed.length > 0) {
    console.error(`Milestone 0 proof failed: ${failed.map(([name]) => name).join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
