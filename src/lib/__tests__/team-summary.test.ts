import { formatPct, projectedRecord, teamSummarySentences } from "@/lib/team-summary";

const BASKETBALL_SCHEDULE = [
  { opponent: "Virginia", location: "Home", status: "W", team_win_prob: 0.81 },
  { opponent: "North Carolina", location: "Away", status: "2026-02-07", team_win_prob: 0.55 },
  { opponent: "Wake Forest", location: "Home", status: "2026-02-10", team_win_prob: 0.9 },
];

describe("formatPct", () => {
  it("rounds like the tables, without claiming certainty", () => {
    expect(formatPct(99.1)).toBe("99%");
    expect(formatPct(99.7)).toBe("over 99%");
    expect(formatPct(100)).toBe("100%");
    expect(formatPct(0.2)).toBe("under 1%");
    expect(formatPct(0)).toBe("0%");
  });
});

describe("projectedRecord", () => {
  it("adds the expected wins of the games left", () => {
    // 14-2 with 0.55 + 0.9 = 1.45 expected wins in 2 games: 15-3.
    expect(projectedRecord("14-2", BASKETBALL_SCHEDULE)).toEqual({ wins: 15, losses: 3, gamesLeft: 2 });
  });

  it("is null when the season is over or a game has no probability", () => {
    expect(projectedRecord("14-2", [{ opponent: "A", status: "W" }])).toBeNull();
    expect(projectedRecord("14-2", [{ opponent: "A", status: "2026-02-07", team_win_prob: null }])).toBeNull();
    expect(projectedRecord(undefined, BASKETBALL_SCHEDULE)).toBeNull();
  });
});

describe("teamSummarySentences", () => {
  it("basketball: record, projection, NCAA odds with seed, next game", () => {
    const sentences = teamSummarySentences(
      "basketball",
      {
        team_name: "Duke",
        conference: "ACC",
        overall_record: "14-2",
        conference_record: "5-0",
        kenpom_rank: 4,
        tournament_bid_pct: 99.1,
        average_seed: 1.6,
        seed_distribution: { "1": 52.0, "2": 38.0, "3": 9.1 },
      },
      BASKETBALL_SCHEDULE,
      "ACC",
    );
    expect(sentences).toEqual([
      "Duke is 14-2 overall and 5-0 in ACC play, ranked #4 by KenPom.",
      "With 2 games left on its schedule, Duke projects to finish about 15-3.",
      "Duke's chance of making the NCAA tournament is 99%, with an average projected seed of 1.6 (most often a 1 seed, 52% of simulations).",
      "Next game: at North Carolina on Feb 7, with a 55% chance to win.",
    ]);
  });

  it("football: CFP odds split by route, no rank when unranked", () => {
    const sentences = teamSummarySentences(
      "football",
      {
        team_name: "Alabama",
        conference: "SEC",
        overall_record: "11-1",
        conference_record: "7-1",
        sagarin_rank: 999,
        cfp_bid_pct: 87.4,
        conf_champ_overall_pct: 41.2,
        at_large_overall_pct: 46.2,
      },
      [{ opponent: "Georgia", location: "Neutral", status: "2026-12-05", team_win_prob: 0.48 }],
      "SEC",
    );
    expect(sentences).toEqual([
      "Alabama is 11-1 overall and 7-1 in SEC play.",
      "With 1 game left on its schedule, Alabama projects to finish about 11-2.",
      "Alabama's chance of making the College Football Playoff is 87% (41% as SEC champion, 46% at large).",
      "Next game: vs Georgia on Dec 5, with a 48% chance to win.",
    ]);
  });

  it("leaves out what the data doesn't have", () => {
    expect(
      teamSummarySentences("basketball", { team_name: "X", conference: "SWAC", tournament_bid_pct: 0 }, [], "SWAC"),
    ).toEqual(["X's chance of making the NCAA tournament is 0%."]);
    expect(teamSummarySentences("football", { team_name: "X", conference: "SEC" }, [], "SEC")).toEqual([]);
  });
});
