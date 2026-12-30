const TIME_UNITS = [
  { label: "d", seconds: 86_400 },
  { label: "h", seconds: 3_600 },
  { label: "m", seconds: 60 },
] as const;

const ONE_WEEK_IN_SECONDS = 604_800;

export function timeAgo(timestamp: number): string {
  const diffInSeconds = Math.floor((Date.now() - timestamp) / 1_000);

  if (diffInSeconds < 60) {
    return "just now";
  }

  if (diffInSeconds >= ONE_WEEK_IN_SECONDS) {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  for (const unit of TIME_UNITS) {
    const count = Math.floor(diffInSeconds / unit.seconds);
    if (count >= 1) {
      return `${count}${unit.label} ago`;
    }
  }

  return "just now";
}
