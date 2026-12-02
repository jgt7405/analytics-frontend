import { allowedSpots, entryStats, isValidOrder, moveEntry, type BallotRules } from "../cfp-seeding";
import type { CfpSeedingEntry, CfpSeedingGame, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";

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

describe("entryStats", () => {
  const team = (rating_rank: number, extra: Partial<CfpTeamStats> = {}): CfpTeamStats => ({
    wins: 11, losses: 1, rating: 1, rating_rank, twv: 0, cfp_twv: 0, cfp_rank: rating_rank,
    top_wins: [
      { team_name: "A", rating_rank: 7, cfp_rank: 13 },
      { team_name: "B", rating_rank: 15, cfp_rank: null },
      { team_name: "C", rating_rank: 18, cfp_rank: null },
    ],
    loss_list: [{ team_name: "D", rating_rank: 22, cfp_rank: 23 }],
    ...extra,
  });
  const stats = { Georgia: team(1), Texas: team(3) };
  const games: CfpSeedingGame[] = [
    { team: "Georgia", opponent: "Texas", team_prob: 74, conference: "SEC", group: "main", winner: null },
  ];
  const entry = (result: "W" | "L" | null, played: "W" | "L" | null = null): CfpSeedingEntry => ({
    id: "x", team_name: "Georgia", result, logo_url: "", win_prob: 74, played,
  });

  it("adds a title-game win to the record and top wins", () => {
    const s = entryStats(entry("W"), stats, games)!;
    expect(`${s.wins}-${s.losses}`).toBe("12-1");
    expect(s.top_wins.map((o) => o.team_name)).toEqual(["Texas", "A", "B"]);
    expect(s.top_wins[0]).toMatchObject({ rating_rank: 3, cfp_rank: 3, title: true });
  });

  it("adds a title-game loss to the record and losses", () => {
    const s = entryStats(entry("L"), stats, games)!;
    expect(`${s.wins}-${s.losses}`).toBe("11-2");
    expect(s.loss_list.map((o) => o.team_name)).toEqual(["Texas", "D"]);
  });

  it("leaves teams not playing and played games alone", () => {
    expect(entryStats(entry(null), stats, games)).toBe(stats.Georgia);
    expect(entryStats(entry("W", "W"), stats, games)).toBe(stats.Georgia);
  });
});
