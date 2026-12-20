import * as v from "valibot";

const LatencyModeSchema = v.picklist(["NORMAL", "LOW", "ULTRALOW"]);

const VideoStatsSchema = v.object({
  latency_class: LatencyModeSchema,
});

export type LatencyMode = v.InferOutput<typeof LatencyModeSchema>;

export function parseLatencyMode(stats: unknown): LatencyMode {
  return v.parse(VideoStatsSchema, stats).latency_class;
}
