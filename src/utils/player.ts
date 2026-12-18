import * as v from "valibot";

const LatencyClassSchema_ = v.picklist(["NORMAL", "LOW", "ULTRALOW"]);

export type LatencyClass = v.InferOutput<typeof LatencyClassSchema_>;

const VideoStatsSchema = v.object({
  latency_class: LatencyClassSchema_,
  live: v.picklist(["live", "dvr"]),
});

type VideoStats = v.InferOutput<typeof VideoStatsSchema>;

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  getVideoStats: v.custom<() => VideoStats>(isFunction),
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
  };
}

export type YouTubePlayer = HTMLElement &
  v.InferOutput<typeof YouTubePlayerSchema>;

export function getYouTubePlayer(): YouTubePlayer {
  const player = document.getElementById("movie_player");

  if (!v.is(YouTubePlayerSchema, player)) {
    throw new Error("YouTube Player is unavailable");
  }

  return player;
}
