import * as v from "valibot";

const LatencyModeSchema = v.picklist(["NORMAL", "LOW", "ULTRALOW"]);

const VideoStatsSchema = v.object({
  latency_class: LatencyModeSchema,
});

export type LatencyMode = v.InferOutput<typeof LatencyModeSchema>;

export function parseLatencyMode(stats: unknown): LatencyMode {
  return v.parse(VideoStatsSchema, stats).latency_class;
}

export function calculateLiveLatency(
  referenceTime: number,
  now = Date.now() / 1000,
): number | null {
  const latency = now - referenceTime;
  return 0 <= latency && latency <= 180 ? latency : null;
}

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  describe("calculateLiveLatency", () => {
    it("returns the latency in seconds", () => {
      expect(calculateLiveLatency(100, 102.5)).toBe(2.5);
    });

    it("accepts latencies from 0 to 180 seconds", () => {
      expect(calculateLiveLatency(100, 100)).toBe(0);
      expect(calculateLiveLatency(100, 280)).toBe(180);
    });

    it("rejects invalid latencies", () => {
      expect(calculateLiveLatency(100, 99)).toBeNull();
      expect(calculateLiveLatency(100, 281)).toBeNull();
      expect(calculateLiveLatency(NaN, 100)).toBeNull();
    });
  });
}
