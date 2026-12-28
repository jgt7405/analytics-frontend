import ratings2025 from "../ratings-2025-26.json";
import { venueProbabilities } from "../win-probability";

describe("venueProbabilities", () => {
  it("matches the pipeline's formula against an equal opponent", () => {
    const p = venueProbabilities(16.5, 16.5);
    expect(p.home).toBeCloseTo(0.62, 3);
    expect(p.neutral).toBe(0.5);
    expect(p.away).toBeCloseTo(0.38, 3);
  });

  it("mirrors: one team's home chance is the other's away loss", () => {
    expect(venueProbabilities(10, 25).home + venueProbabilities(25, 10).away).toBeCloseTo(1, 10);
  });

  it("orders home over neutral over away for every 2025-26 opponent", () => {
    const base = ratings2025[49][1] as number;
    for (const [, rating] of ratings2025) {
      const p = venueProbabilities(base, rating as number);
      expect(p.home).toBeGreaterThan(p.neutral);
      expect(p.neutral).toBeGreaterThan(p.away);
    }
  });
});

it("2025-26 ratings are complete and in rank order", () => {
  expect(ratings2025).toHaveLength(365);
  const values = ratings2025.map(([, rating]) => rating as number);
  expect(values).toEqual([...values].sort((a, b) => b - a));
});

// Claims made in the page's text and the gap chart's fixed 0-25 axis.
it("location is worth the most, 24 points, against an equal team", () => {
  const gap = (diff: number) => {
    const p = venueProbabilities(diff, 0);
    return { total: p.home - p.away, home: p.home - p.neutral, away: p.neutral - p.away };
  };
  expect(gap(0).total).toBeCloseTo(0.24, 3);
  for (let diff = 1; diff <= 60; diff++) {
    expect(gap(diff).total).toBeLessThan(gap(0).total);
    expect(gap(-diff).total).toBeLessThan(gap(0).total);
    expect(gap(-diff).home).toBeGreaterThan(gap(-diff).away);
    expect(gap(diff).away).toBeGreaterThan(gap(diff).home);
  }
});
