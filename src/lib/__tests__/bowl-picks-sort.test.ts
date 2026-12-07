import { kickoffMinutes, nextSort, sortBowlRows, spreadSize, type BowlSortRow } from "../bowl-picks-sort";

const row = (number: number, values: Partial<BowlSortRow>): BowlSortRow => ({
  number, bowl: null, team1: null, team2: null, date: null, time: null, tv: null,
  winner: null, points: null, jthom: null, spread: null, notes: null, ...values,
});

describe("bowl picks sorting", () => {
  it("parses kickoff times and spreads", () => {
    expect(kickoffMinutes("12:00 PM")).toBe(720);
    expect(kickoffMinutes("11:30 AM")).toBe(690);
    expect(kickoffMinutes("9:00 PM")).toBe(1260);
    expect(spreadSize("Miami (FL) -6.5")).toBe(6.5);
    expect(spreadSize(null)).toBeNull();
  });

  it("sorts numbers and text either way, blanks last, ties in game order", () => {
    const rows = [row(1, { points: 5, bowl: "Sun Bowl" }), row(2, { points: null, bowl: "alamo Bowl" }), row(3, { points: 30, bowl: "Sun Bowl" })];
    const order = (key: "points" | "bowl", direction: "asc" | "desc") => sortBowlRows(rows, { key, direction }).map((r) => r.number);
    expect(order("points", "asc")).toEqual([1, 3, 2]);
    expect(order("points", "desc")).toEqual([3, 1, 2]);
    expect(order("bowl", "asc")).toEqual([2, 1, 3]);
    expect(order("bowl", "desc")).toEqual([1, 3, 2]);
  });

  it("flips on a second click; points and win % start high", () => {
    expect(nextSort({ key: "number", direction: "asc" }, "number")).toEqual({ key: "number", direction: "desc" });
    expect(nextSort({ key: "number", direction: "asc" }, "points")).toEqual({ key: "points", direction: "desc" });
    expect(nextSort({ key: "points", direction: "desc" }, "bowl")).toEqual({ key: "bowl", direction: "asc" });
  });
});
