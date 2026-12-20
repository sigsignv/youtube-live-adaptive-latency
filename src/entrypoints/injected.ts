import { defineUnlistedScript } from "#imports";
import { applyLatencyControlCommand } from "~/utils/control";
import { onNavigateToWatchPage } from "~/utils/event";
import { createYouTubePlayer } from "~/utils/player";
import {
  countBufferingEvents,
  StabilityObserver,
  type StabilityObserverEntry,
} from "~/utils/stability";

export default defineUnlistedScript(() => {
  const script = document.currentScript;
  if (!script) {
    return;
  }

  onNavigateToWatchPage(() => {
    const player = createYouTubePlayer();

    if (!player.isLiveWatchPage()) {
      return;
    }

    let stabilityEntries: StabilityObserverEntry[] = [];
    const observer = new StabilityObserver((entries) => {
      stabilityEntries = entries;
    });

    const adaptiveLatency = async () => {
      if (player.getPlaybackRate() !== 1.0) {
        return;
      }

      await player.catchUpToLiveHead();

      const latencyMode = player.getLatencyMode();
      if (latencyMode !== "LOW" && latencyMode !== "ULTRALOW") {
        return;
      }

      const latency = getLiveLatency(player);
      if (latency === null) {
        return;
      }

      if (latency < 2.4) {
        console.log({ kind: "slow mode", latency });
        return applyLatencyControlCommand({
          player: player,
          targetPlaybackRate: 0.95,
          stopConditions: [
            () => {
              const currentLatency = getLiveLatency(player);
              return currentLatency === null || currentLatency > 2.5;
            },
          ],
          pollIntervalMs: 50,
        })
          .then(() => console.log({ kind: "slow mode applied" }))
          .catch((ex) => {
            console.error("Failed to apply latency control command:", ex);
          });
      }

      if (latency > 2.6 && latency < 3.5) {
        console.log({ kind: "fast mode", latency });
        return applyLatencyControlCommand({
          player: player,
          targetPlaybackRate: 1.05,
          stopConditions: [
            () => countBufferingEvents(stabilityEntries, 30_000) > 0,
            () => {
              const currentLatency = getLiveLatency(player);
              const buffering = countBufferingEvents(stabilityEntries, 300_000);
              return (
                currentLatency === null ||
                currentLatency < 2.5 + buffering * 0.1
              );
            },
          ],
          pollIntervalMs: 50,
        })
          .then(() => console.log({ kind: "fast mode applied" }))
          .catch((ex) => {
            console.error("Failed to apply latency control command:", ex);
          });
      }

      if (latency >= 3.5) {
        console.log({ kind: "super fast mode", latency });
        return applyLatencyControlCommand({
          player: player,
          targetPlaybackRate: 1.25,
          stopConditions: [
            () => {
              const currentLatency = getLiveLatency(player);
              return currentLatency === null || currentLatency < 3.5;
            },
          ],
          pollIntervalMs: 500,
        })
          .then(() => console.log({ kind: "super fast mode applied" }))
          .catch((ex) => {
            console.error("Failed to apply latency control command:", ex);
          });
      }
    };

    const video = player.getVideoElement();
    if (!video) {
      return;
    }
    observer.observe(video);

    video.addEventListener("playing", adaptiveLatency);
    const timer = setInterval(adaptiveLatency, 10 * 1000);

    return () => {
      clearInterval(timer);
      video.removeEventListener("playing", adaptiveLatency);
      observer.disconnect();
    };
  });
});

function getLiveLatency(
  player: Pick<ReturnType<typeof createYouTubePlayer>, "getMediaReferenceTime">,
): number | null {
  const current = Date.now() / 1000;
  const time = player.getMediaReferenceTime();
  return typeof time === "number" && !Number.isNaN(time)
    ? current - time
    : null;
}
