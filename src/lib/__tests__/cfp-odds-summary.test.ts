import { MAX_TEAMS, cfpOddsLines } from "@/lib/cfp-odds-summary";

describe("cfpOddsLines", () => {
  it("lists contenders, most likely first, with title odds when there are any", () => {
    expect(
      cfpOddsLines([
        { team_name: "Indiana", CFP_First_Round: 76.3, CFP_Champion: 0.4 },
        { team_name: "Georgia", CFP_First_Round: 100, CFP_Champion: 51.7 },
        { team_name: "Boise State", CFP_First_Round: 95.4, CFP_Champion: 0 },
        { team_name: "Texas", CFP_First_Round: 100, CFP_Champion: 11.9 },
        { team_name: "New Mexico", CFP_First_Round: 0.1, CFP_Champion: 0 },
      ]),
    ).toEqual([
      { team: "Georgia", text: "100% to make the playoff, 52% to win the national championship" },
      { team: "Texas", text: "100% to make the playoff, 12% to win the national championship" },
      { team: "Boise State", text: "95% to make the playoff" },
      { team: "Indiana", text: "76% to make the playoff, under 1% to win the national championship" },
    ]);
  });

  it(`stops at ${MAX_TEAMS} teams and handles no data`, () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({
      team_name: `Team ${i}`,
      CFP_First_Round: 100 - i,
      CFP_Champion: 1,
    }));
    expect(cfpOddsLines(rows)).toHaveLength(MAX_TEAMS);
    expect(cfpOddsLines(undefined)).toEqual([]);
    expect(cfpOddsLines([])).toEqual([]);
  });
});
