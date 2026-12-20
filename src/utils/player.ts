import * as v from "valibot";
import { getBufferedAhead } from "./buffer";

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  getVideoStats: v.custom<() => unknown>(isFunction),
  getPlaybackRate: v.custom<() => number>(isFunction),
  setPlaybackRate: v.custom<(rate: number) => void>(isFunction),
  isAtLiveHead: v.custom<() => boolean>(isFunction),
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

  const getBufferHealth = () => {
    const video = player.querySelector("video");
    return video ? getBufferedAhead(video) : null;
  };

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
    getLatencyClass,
    isLiveWatchPage,
    catchUpToLiveHead,

    // Compatibility
    getVideoElement: () => player.querySelector("video"),
    getPlaybackRate: () => player.getPlaybackRate(),
    setPlaybackRate: (rate: number) => player.setPlaybackRate(rate),
    getMediaReferenceTime: () => player.getMediaReferenceTime(),
  };
}
