import * as v from "valibot";
import { getBufferedAhead } from "./buffer";
import { calculateLiveLatency, parseLatencyMode } from "./latency";

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  getVideoStats: v.custom<() => unknown>(isFunction),
  getPlaybackRate: v.custom<() => number>(isFunction),
  setPlaybackRate: v.custom<(rate: number) => void>(isFunction),
  isAtLiveHead: v.custom<() => boolean>(isFunction),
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

  const getBufferHealth = () => {
    const video = player.querySelector("video");
    return video ? getBufferedAhead(video) : null;
  };

  const getLatencyMode = () => {
    try {
      return parseLatencyMode(player.getVideoStats());
    } catch {
      return null;
    }
  };

  const getLiveLatency = () => {
    return calculateLiveLatency(player.getMediaReferenceTime());
  };

  const isLiveWatchPage = () => {
    try {
      return v.is(LiveSchema, player.getVideoStats());
    } catch {
      return false;
    }
  };

  const catchUpToLiveHead = async () => {
    if (player.getPlaybackRate() !== 1.0 || player.isAtLiveHead()) {
      return;
    }

    player.setPlaybackRate(1.25);

    try {
      while (!player.isAtLiveHead()) {
        await new Promise((resolve) => setTimeout(resolve, 100));

        if (player.getPlaybackRate() !== 1.25) {
          return;
        }
      }
    } finally {
      if (player.getPlaybackRate() === 1.25) {
        player.setPlaybackRate(1.0);
      }
    }
  };

  return {
    getBufferHealth,
    getLatencyMode,
    getLiveLatency,
    isLiveWatchPage,
    catchUpToLiveHead,

    // Compatibility
    getVideoElement: () => player.querySelector("video"),
    getPlaybackRate: () => player.getPlaybackRate(),
    setPlaybackRate: (rate: number) => player.setPlaybackRate(rate),
  };
}
