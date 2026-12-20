import * as v from "valibot";

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  getVideoStats: v.custom<() => unknown>(isFunction),
  getPlaybackRate: v.custom<() => number>(isFunction),
  setPlaybackRate: v.custom<(rate: number) => void>(isFunction),
  getMediaReferenceTime: v.custom<() => number>(isFunction),
});

const LatencyClassSchema = v.object({
  latency_class: v.picklist(["NORMAL", "LOW", "ULTRALOW"]),
});

const LiveSchema = v.object({
  live: v.picklist(["live", "dvr"]),
});

export type LatencyClass = v.InferOutput<
  typeof LatencyClassSchema
>["latency_class"];

export function createYouTubePlayer() {
  const player = document.getElementById("movie_player");
  if (!v.is(YouTubePlayerSchema, player)) {
    throw new Error("could not find YouTube player");
  }

  const getLatencyClass = () => {
    try {
      return v.parse(LatencyClassSchema, player.getVideoStats()).latency_class;
    } catch {
      return "";
    }
  };

  const isLiveWatchPage = () => {
    try {
      return v.is(LiveSchema, player.getVideoStats());
    } catch {
      return false;
    }
  };

  return {
    getLatencyClass,
    isLiveWatchPage,

    // Compatibility
    getVideoElement: () => player.querySelector("video"),
    getPlaybackRate: () => player.getPlaybackRate(),
    setPlaybackRate: (rate: number) => player.setPlaybackRate(rate),
    getMediaReferenceTime: () => player.getMediaReferenceTime(),
  };
}
