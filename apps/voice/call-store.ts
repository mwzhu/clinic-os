import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { TranscriptSegment } from "./types.ts";

export interface StoredCall {
  id: string;
  callSid: string;
  clinicId: string;
  channelAccountId: string;
  state: string;
  disposition: "completed" | "transferred" | "failed";
  startedAt: string;
  endedAt?: string;
  recording?: {
    consentState: "disclosed_recording" | "not_recorded";
    storageUri?: string;
    frameCount?: number;
  };
  transcript: TranscriptSegment[];
  metrics: {
    responseLatencyMs?: number;
    toolLatenciesMs: number[];
    clearEvents: number;
  };
}

export class LocalCallStore {
  private readonly filePath: string;

  constructor(filePath = path.join(process.cwd(), "apps/voice/data/calls.json")) {
    this.filePath = filePath;
  }

  async upsert(call: StoredCall) {
    const calls = await this.readAll();
    const index = calls.findIndex((storedCall) => storedCall.callSid === call.callSid);

    if (index >= 0) {
      calls[index] = call;
    } else {
      calls.push(call);
    }

    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(calls, null, 2));
  }

  async readAll() {
    try {
      const contents = await readFile(this.filePath, "utf8");
      return JSON.parse(contents) as StoredCall[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }

      throw error;
    }
  }
}
