// Sorting for the bowl picks entry sheet: every column header sorts by
// that column. Blank cells (no pick, no points, no line) sort last in
// either direction; ties keep game order.

export type BowlSortKey =
  | "number"
  | "bowl"
  | "team1"
  | "team2"
  | "date"
  | "time"
  | "tv"
  | "winner"
  | "points"
  | "jthom"
  | "spread"
  | "notes";

export type SortDirection = "asc" | "desc";

export interface BowlSortState {
  key: BowlSortKey;
  direction: SortDirection;
}

/** A row's sort values, one per column; null is blank. */
export type BowlSortRow = { number: number } & Record<BowlSortKey, string | number | null>;

/** "7:30 PM" -> minutes after midnight. */
export function kickoffMinutes(time: string): number {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return hour * 60 + Number(match[2]);
}

/** "Tulsa -7.5" -> 7.5, the size of the line. */
export const spreadSize = (spread: string | null): number | null => {
  const match = spread?.match(/-(\d+(?:\.\d+)?)$/);
  return match ? Number(match[1]) : null;
};

const isBlank = (v: string | number | null) => v == null || v === "";

export function sortBowlRows<T extends BowlSortRow>(rows: readonly T[], { key, direction }: BowlSortState): T[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (isBlank(x) || isBlank(y)) {
      if (isBlank(x) && isBlank(y)) return a.number - b.number;
      return isBlank(x) ? 1 : -1;
    }
    const cmp =
      typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), undefined, { sensitivity: "base", numeric: true });
    return cmp !== 0 ? cmp * sign : a.number - b.number;
  });
}

/** Clicking a header: a new column starts ascending (descending for
 *  points and win %, where high is what people look for); the same column
 *  flips. */
export function nextSort(current: BowlSortState, key: BowlSortKey): BowlSortState {
  if (current.key === key) return { key, direction: current.direction === "asc" ? "desc" : "asc" };
  return { key, direction: key === "points" || key === "jthom" ? "desc" : "asc" };
}
