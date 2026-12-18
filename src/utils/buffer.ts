function* reversedTimeRanges(ranges: TimeRanges) {
  for (let i = ranges.length - 1; i >= 0; i--) {
    yield {
      start: ranges.start(i),
      end: ranges.end(i),
    };
  }
}

export function getBufferedAhead(video: HTMLMediaElement): number {
  const { buffered, currentTime } = video;

  for (const { start, end } of reversedTimeRanges(buffered)) {
    if (start <= currentTime && currentTime < end) {
      return end - currentTime;
    }
  }

  return 0;
}
