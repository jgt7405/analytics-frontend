// Time ranges for the usage dashboards (compare and game preview analytics),
// the same short windows the site statistics page offers. For "hour" and
// "24h" the backend lists activity by hour: its `daily_bucket` is "hour" and
// each row's `date` is "YYYY-MM-DD HH:00" in Central time.

export const ANALYSIS_PERIODS = [
  ["hour", "Past hour"], ["24h", "Past 24 hours"],
  ["7", "7 days"], ["30", "30 days"], ["90", "90 days"],
  ["365", "1 year"], ["all", "All time"],
] as const;

export type ActivityBucket = "day" | "hour";

/** "12-16" for a day row, "2 PM" for an hour row. */
export function activityLabel(date: string, bucket: ActivityBucket | undefined) {
  const hour = bucket === "hour" ? /^\d{4}-\d{2}-\d{2} (\d{2}):/.exec(date) : null;
  if (!hour) return date.slice(5);
  const value = Number(hour[1]);
  return `${value % 12 || 12} ${value < 12 ? "AM" : "PM"}`;
}

/** Panel heading: "Teams added by day" / "Teams added by hour". */
export function activityHeading(subject: string, bucket: ActivityBucket | undefined) {
  return `${subject} by ${bucket === "hour" ? "hour" : "day"}`;
}
