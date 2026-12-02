import { allowedSpots, isValidOrder, moveEntry, type BallotRules } from "../cfp-seeding";

const rules: BallotRules = {
  defaults: ["a-w", "b-w", "a-l", "c", "b-l", "d", "e"],
  maxMove: 3,
  pairs: [["a-w", "a-l"], ["b-w", "b-l"]],
};

describe("cfp seeding ballot rules", () => {
  it("accepts the starting order", () => {
    expect(isValidOrder(rules.defaults, rules)).toBe(true);
  });

  it("keeps a team's win ahead of its loss", () => {
    const spots = allowedSpots(rules.defaults, "a-w", new Set(), rules);
    // a-w can't drop behind a-l (spot 2 or later).
    expect(spots).toEqual([0, 1]);
  });

  it("stops at placed entries and at the move limit", () => {
    const placed = new Set(["a-w"]);
    const spots = allowedSpots(rules.defaults, "b-l", placed, rules);
    // Not ahead of a-w (placed) or b-w (pair); at most 3 places from spot 4.
    expect(Math.min(...spots)).toBe(2);
    expect(Math.max(...spots)).toBe(6);
    expect(spots).toContain(4);
  });

  it("rejects an order that pushes another entry past the limit", () => {
    const order = moveEntry(moveEntry(rules.defaults, 0, 3), 0, 3);
    expect(isValidOrder(order, { ...rules, maxMove: 1 })).toBe(false);
  });
});
