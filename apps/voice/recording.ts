import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface RecordingFrame {
  direction: "inbound" | "outbound";
  payload: string;
  at: string;
}

export class LocalRecordingSink {
  private readonly frames: RecordingFrame[] = [];
  private readonly input: {
    callSid: string;
    consentState: "disclosed_recording" | "not_recorded";
    rootDir: string;
  };

  constructor(input: { callSid: string; consentState: "disclosed_recording" | "not_recorded"; rootDir: string }) {
    this.input = input;
  }

  append(frame: Omit<RecordingFrame, "at">) {
    if (this.input.consentState === "not_recorded") {
      return;
    }

    this.frames.push({ ...frame, at: new Date().toISOString() });
  }

  async finalize() {
    if (this.input.consentState === "not_recorded") {
      return null;
    }

    const dir = path.join(this.input.rootDir, "phi-voice", "mock-recordings");
    const key = `${this.input.callSid}.json`;
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, key), JSON.stringify(this.frames, null, 2));

    return {
      storageUri: `local://phi-voice/mock-recordings/${key}`,
      frameCount: this.frames.length,
    };
  }
}
