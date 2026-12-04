import { formatPct, teamSummarySentences, withArticle } from "@/lib/team-summary";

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

describe("withArticle", () => {
  it("says an before eight, eleven, eighteen, over and under", () => {
    expect(withArticle("55%")).toBe("a 55%");
    expect(withArticle("81%")).toBe("an 81%");
    expect(withArticle("8%")).toBe("an 8%");
    expect(withArticle("11%")).toBe("an 11%");
    expect(withArticle("18%")).toBe("an 18%");
    expect(withArticle("11")).toBe("an 11");
    expect(withArticle("1")).toBe("a 1");
    expect(withArticle("110%")).toBe("a 110%");
    expect(withArticle("over 99%")).toBe("an over 99%");
  });
});

describe("teamSummarySentences", () => {
  it("basketball: record, standings projection, NCAA odds with seed, next game", () => {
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
      { avg_standing: 2.34, standings_distribution: { "1.0": 41.2, "2.0": 30 }, projected_conf_wins: 14.17 },
    );
    expect(sentences).toEqual([
      "Duke is 14-2 overall and 5-0 in ACC play, ranked #4 in the composite ratings.",
      "Duke is projected for 14.2 ACC wins and an average finish of 2.3 in the ACC standings, with a 41% chance of finishing first or tied for first.",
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
      "Alabama's chance of making the College Football Playoff is 87% (41% as SEC champion, 46% at large).",
      "Next game: vs Georgia on Dec 5, with a 48% chance to win.",
    ]);
  });

  it("standings: no first-place clause at 0%, nothing before the simulations run", () => {
    const info = { team_name: "X", conference: "SEC" };
    expect(
      teamSummarySentences("football", info, [], "SEC", {
        avg_standing: 9.6,
        standings_distribution: { "9": 40, "10": 60 },
        projected_conf_wins: 3.4,
      }),
    ).toEqual(["X is projected for 3.4 SEC wins and an average finish of 9.6 in the SEC standings."]);
    expect(
      teamSummarySentences("football", info, [], "SEC", { avg_standing: 0, standings_distribution: {} }),
    ).toEqual([]);
    expect(teamSummarySentences("football", info, [], "SEC", null)).toEqual([]);
  });

  it("standings: a settled finish, alone or tied", () => {
    const info = { team_name: "Texas", conference: "SEC" };
    const settled = { avg_standing: 2, standings_distribution: { "2": 100 }, projected_conf_wins: 7 };
    expect(teamSummarySentences("football", info, [], "SEC", { ...settled, settled_place_teams: 1 })).toEqual([
      "Texas finished 2nd in the SEC regular-season standings.",
    ]);
    expect(teamSummarySentences("football", info, [], "SEC", { ...settled, settled_place_teams: 2 })).toEqual([
      "Texas finished tied for 2nd in the SEC regular-season standings.",
    ]);
  });

  it("basketball: average seed without a seed distribution", () => {
    expect(
      teamSummarySentences(
        "basketball",
        { team_name: "Duke", conference: "ACC", tournament_bid_pct: 100, average_seed: 2.094, seed_distribution: null },
        [],
        "ACC",
      ),
    ).toEqual(["Duke's chance of making the NCAA tournament is 100%, with an average projected seed of 2.1."]);
  });

  it("leaves out what the data doesn't have", () => {
    expect(
      teamSummarySentences("basketball", { team_name: "X", conference: "SWAC", tournament_bid_pct: 0 }, [], "SWAC"),
    ).toEqual(["X's chance of making the NCAA tournament is 0%."]);
    expect(teamSummarySentences("football", { team_name: "X", conference: "SEC" }, [], "SEC")).toEqual([]);
  });
});
