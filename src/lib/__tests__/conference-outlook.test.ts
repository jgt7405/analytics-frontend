import { conferenceOutlookLines } from "@/lib/conference-outlook";

describe("conferenceOutlookLines", () => {
  it("lists every team by projected finish with wins, title chance and tiebreak finish", () => {
    expect(
      conferenceOutlookLines([
        {
          team_name: "Miami",
          avg_standing: 2.6,
          avg_projected_conf_wins: 13.973,
          standings_distribution: { "1": 29.7, "2": 30 },
          Conf_Standing_No_Ties_Avg: 2.9,
        },
        {
          team_name: "Duke",
          avg_standing: 1.548,
          avg_projected_conf_wins: 15.163,
          standings_distribution: { "1.0": "64.3" },
          Conf_Standing_No_Ties_Avg: 1.81,
        },
        {
          team_name: "Georgia Tech",
          avg_standing: 17.5,
          avg_projected_conf_wins: 2.87,
          standings_distribution: { "18": 60 },
          Conf_Standing_No_Ties_Avg: 17.9,
        },
        { team_name: "Clemson", avg_standing: 14.2, avg_projected_conf_wins: 6.089, standings_distribution: { "1": 0.01 } },
      ]),
    ).toEqual([
      {
        team: "Duke",
        text: "projected 15.2 conference wins, 64% chance of a first-place finish (outright or tied), average finish 1.8 with tiebreakers applied",
      },
      {
        team: "Miami",
        text: "projected 14.0 conference wins, 30% chance of a first-place finish (outright or tied), average finish 2.9 with tiebreakers applied",
      },
      { team: "Clemson", text: "projected 6.1 conference wins, average finish 14.2" },
      { team: "Georgia Tech", text: "projected 2.9 conference wins, average finish 17.9 with tiebreakers applied" },
    ]);
  });

  it("skips rows without projections and handles no data", () => {
    expect(
      conferenceOutlookLines([
        { team_name: "X", avg_standing: Number.NaN, avg_projected_conf_wins: 3 },
        { team_name: "Y", avg_standing: 2, avg_projected_conf_wins: undefined as unknown as number },
      ]),
    ).toEqual([]);
    expect(conferenceOutlookLines(undefined)).toEqual([]);
  });
});
