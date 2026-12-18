/** "2026-12-18" -> "December 18, 2026" (read as a calendar date, no time zone shift). */
export function formatSnapshotDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
