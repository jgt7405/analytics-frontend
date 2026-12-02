import { allowedSpots, clampSpot, entryStats, fieldFor, formatSeedRange, seedMatrix, seedRanges, teamSummary, isValidOrder, moveEntry, type BallotRules } from "../cfp-seeding";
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
    rank: rating_rank, wins: 11, losses: 1, rating: 1, rating_rank, twv: 0, cfp_twv: 0, cfp_rank: rating_rank,
    top_wins: [
      { team_name: "A", rank: 13, rating_rank: 7, cfp_rank: 13 },
      { team_name: "B", rank: 30, rating_rank: 15, cfp_rank: null },
      { team_name: "C", rank: 33, rating_rank: 18, cfp_rank: null },
    ],
    loss_list: [{ team_name: "D", rank: 23, rating_rank: 22, cfp_rank: 23 }],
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
    expect(s.top_wins[0]).toMatchObject({ rank: 3, cfp_rank: 3, title: true });
  });

  it("adds a title-game loss to the record and losses", () => {
    const s = entryStats(entry("L"), stats, games)!;
    expect(`${s.wins}-${s.losses}`).toBe("11-2");
    // Worst loss first: D (CFP 23) before Texas (CFP 3).
    expect(s.loss_list.map((o) => o.team_name)).toEqual(["D", "Texas"]);
  });

  it("adds the title game to TWV; TWV* leaves out a loss", () => {
    const withTitle = { ...stats, Georgia: team(1, { twv: 1.62, title_twv_win: 0.744, title_twv_loss: -0.256 }) };
    const w = entryStats(entry("W"), withTitle, games)!;
    expect([w.twv, w.twv_no_cg_loss]).toEqual([2.36, 2.36]);
    const l = entryStats(entry("L"), withTitle, games)!;
    expect([l.twv, l.twv_no_cg_loss]).toEqual([1.36, 1.62]);
  });

  it("orders wins best first by rank (CFP 1-25, then composite order)", () => {
    const s = entryStats(entry("W"), {
      ...stats,
      Georgia: team(1, {
        top_wins: [
          { team_name: "Rank 26", rank: 26, rating_rank: 5, cfp_rank: null },
          { team_name: "CFP 21", rank: 21, rating_rank: 15, cfp_rank: 21 },
          { team_name: "CFP 13", rank: 13, rating_rank: 7, cfp_rank: 13 },
        ],
      }),
    }, games)!;
    expect(s.top_wins.map((o) => o.team_name)).toEqual(["Texas", "CFP 13", "CFP 21"]);
  });

  it("leaves teams not playing and played games alone", () => {
    const unchanged = { ...stats.Georgia, twv_no_cg_loss: stats.Georgia.twv };
    expect(entryStats(entry(null), stats, games)).toEqual(unchanged);
    expect(entryStats(entry("W", "W"), stats, games)).toEqual(unchanged);
  });
});

describe("clampSpot", () => {
  it("lands on the target when allowed, else the furthest allowed spot toward it", () => {
    const spots = [3, 4, 5, 6, 7];
    expect(clampSpot(spots, 5, 6)).toBe(6);
    expect(clampSpot(spots, 5, 12)).toBe(7);
    expect(clampSpot(spots, 5, 0)).toBe(3);
    expect(clampSpot([5], 5, 9)).toBe(5);
  });
});

describe("seedRanges", () => {
  const e = (id: string, team_name: string, result: "W" | "L" | null): CfpSeedingEntry => ({
    id, team_name, result, logo_url: "", win_prob: null, played: null,
  });
  const entries = [
    e("gw", "Georgia", "W"), e("uw", "Utah", "W"), e("gl", "Georgia", "L"), e("ul", "Utah", "L"),
    e("txw", "Texas", "W"), e("nd", "Notre Dame", null), e("txl", "Texas", "L"), e("ttw", "Texas Tech", "W"),
    e("ttl", "Texas Tech", "L"),
  ];
  const byId = new Map(entries.map((x) => [x.id, x]));
  const games = [{ team: "Georgia", opponent: "Texas" }, { team: "Utah", opponent: "Texas Tech" }];
  const order = entries.map((x) => x.id);

  it("Notre Dame is 3 or 4: Georgia and Utah ahead either way, Texas only when it wins", () => {
    const r = seedRanges(order, byId, games);
    expect(r.get("nd")).toEqual([3, 4]);
    expect(formatSeedRange(r.get("nd")!)).toBe("3/4");
    expect(r.get("gw")).toEqual([1]);
    // Utah W is behind Georgia W only: 1 when Texas wins (Georgia L is behind it).
    expect(r.get("uw")).toEqual([1, 2]);
    // Texas L: Georgia W, Utah (W or L) and Notre Dame ahead; Texas Tech W/L behind.
    expect(r.get("txl")).toEqual([4]);
  });

  it("uses only the real result once a game is played", () => {
    const played = [{ team: "Georgia", opponent: "Texas", winner: "Texas" }, games[1]];
    const r = seedRanges(order, byId, played);
    expect(r.get("nd")).toEqual([4]);
    expect(r.get("gw")).toEqual([]);
  });

  it("formats ranges of three or more as a span", () => {
    expect(formatSeedRange([3, 4, 5])).toBe("3-5");
    expect(formatSeedRange([7])).toBe("7");
    expect(formatSeedRange([])).toBe("–");
  });
});

describe("pair-only rules (no distance limit)", () => {
  const rules: BallotRules = {
    defaults: ["gw", "uw", "nd", "ul", "iowa"],
    maxMove: null,
    pairs: [["gw", "uw"], ["gw", "nd"], ["gw", "ul"], ["gw", "iowa"], ["uw", "ul"]],
  };
  it("lets a card move any distance the pairs allow", () => {
    // Iowa can go anywhere behind Georgia W.
    expect(allowedSpots(rules.defaults, "iowa", new Set(), rules)).toEqual([1, 2, 3, 4]);
    // Utah W can't pass Utah L: without Utah W the list is gw, nd, ul, iowa,
    // so it can go just behind gw (1) or just behind nd (2).
    expect(allowedSpots(rules.defaults, "uw", new Set(), rules)).toEqual([1, 2]);
    expect(isValidOrder(["gw", "iowa", "nd", "uw", "ul"], rules)).toBe(true);
    expect(isValidOrder(["uw", "gw", "nd", "ul", "iowa"], rules)).toBe(false);
  });
});

describe("teamSummary and fieldFor", () => {
  const e = (id: string, team_name: string, result: "W" | "L" | null): CfpSeedingEntry => ({
    id, team_name, result, logo_url: "", win_prob: null, played: null,
  });
  const names = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  // A/B play each other; the rest aren't playing. G5: X beats Y for sure.
  const entries = [e("aw", "A", "W"), e("bw", "B", "W"), e("al", "A", "L"), e("bl", "B", "L"),
    ...names.slice(2).map((n) => e(n, n, null)), e("xw", "X", "W"), e("yw", "Y", "W")];
  const byId = new Map(entries.map((x) => [x.id, x]));
  const order = ["aw", "bw", "al", "bl", ...names.slice(2)];
  const g5 = ["xw", "yw"];
  const games: CfpSeedingGame[] = [
    { team: "A", opponent: "B", team_prob: 75, conference: "", group: "main", winner: null },
    { team: "X", opponent: "Y", team_prob: 100, conference: "", group: "g5", winner: null },
  ];

  it("gives seed odds from the title-game odds", () => {
    const s = teamSummary("A", order, g5, byId, games, undefined, undefined);
    expect(s.seeds[0]).toBeCloseTo(0.75);
    expect(s.seeds[1]).toBeCloseTo(0.25);
    expect(s.inField).toBeCloseTo(1);
  });

  it("pairs 5-12 seeds directly and bye seeds with both first-round teams", () => {
    // Field: A or B, then the other, C..J (seeds 3-10), X (seed 11).
    const c = teamSummary("C", order, g5, byId, games, { F: 1, X: 0 }, { home_logit: 0, slope: 1 });
    expect(c.seeds[2]).toBeCloseTo(1);
    // Seed 3 plays the winner of 6 (F, at home) v 11 (X).
    const f = c.opponents.find((o) => o.team === "F")!;
    expect(f.paired).toBeCloseTo(1);
    expect(f.plays).toBeCloseTo(1 / (1 + Math.exp(-1)));
    expect(c.opponents.find((o) => o.team === "X")!.plays).toBeCloseTo(1 - 1 / (1 + Math.exp(-1)));
    // Seed 11 (X) plays seed 6 directly.
    const x = teamSummary("X", order, g5, byId, games, undefined, undefined);
    expect(x.seeds[10]).toBeCloseTo(1);
    expect(x.opponents).toEqual([
      { team: "F", paired: 1, plays: 1, playsBySeed: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0] },
    ]);
    // C plays F only as the 3 seed.
    expect(f.playsBySeed[2]).toBeCloseTo(f.plays);
  });

  it("builds the field from picked winners", () => {
    expect(fieldFor(order, g5, byId, games, { A: "B", X: "X" })).toEqual(["B", "A", ...names.slice(2), "X"]);
  });
});

describe("seedMatrix", () => {
  it("adds up to 100% at every seed", () => {
    const fields = [
      { p: 0.75, field: ["A", "B", "C"] },
      { p: 0.25, field: ["B", "A", "C"] },
    ];
    const m = seedMatrix(fields);
    expect(m.get("A")!.slice(0, 3)).toEqual([0.75, 0.25, 0]);
    expect(m.get("C")![2]).toBe(1);
    for (let i = 0; i < 3; i++) expect([...m.values()].reduce((t, s) => t + s[i], 0)).toBeCloseTo(1);
  });
});
