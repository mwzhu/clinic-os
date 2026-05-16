import type { TranscriptSegment } from "./types.ts";

export class TranscriptAssembler {
  private readonly startedAt = Date.now();
  private readonly segments: TranscriptSegment[] = [];

  add(segment: Omit<TranscriptSegment, "atSecond"> & { atSecond?: number }) {
    const atSecond = segment.atSecond ?? Math.max(0, Math.round((Date.now() - this.startedAt) / 1000));
    this.segments.push({ ...segment, atSecond });
  }

  all() {
    return [...this.segments];
  }
}
