import * as v from "valibot";

const LatencyClassSchema = v.picklist(["NORMAL", "LOW", "ULTRALOW"]);

export type LatencyClass = v.InferOutput<typeof LatencyClassSchema>;

const VideoStatsSchema = v.object({
  latency_class: LatencyClassSchema,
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

const LiveSchema = v.object({
  live: v.picklist(["live", "dvr"]),
});

export function createYouTubePlayer() {
  const player = document.getElementById("movie_player");
  if (!v.is(YouTubePlayerSchema, player)) {
    throw new Error("could not find YouTube player");
  }

  const isLiveWatchPage = () => {
    try {
      return v.is(LiveSchema, player.getVideoStats());
    } catch {
      return false;
    }
  };

  return {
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

export function getVideoStats(player: YouTubePlayer): VideoStats | null {
  let stats: VideoStats;

  try {
    stats = player.getVideoStats();
  } catch (error) {
    console.error("Failed to get video stats:", error);
    return null;
  }

  const r = v.safeParse(VideoStatsSchema, stats);
  if (!r.success) {
    return null;
  }

  return r.output;
}
