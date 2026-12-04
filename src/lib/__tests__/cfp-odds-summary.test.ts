import { MAX_TEAMS, cfpBracketLines, cfpOddsLines, fieldIsSet, type CfpOddsRow } from "@/lib/cfp-odds-summary";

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

const team = (
  team_name: string,
  [qf, sf, game, champ]: [number, number, number, number],
  firstRound = 100,
): CfpOddsRow => ({
  team_name,
  CFP_First_Round: firstRound,
  CFP_Quarterfinals: qf,
  CFP_Semifinals: sf,
  CFP_Championship: game,
  CFP_Champion: champ,
});

/** A set field: four byes, eight first-round teams. */
function field(): CfpOddsRow[] {
  return [
    team("Georgia", [100, 87.4, 67, 51.7]),
    team("Notre Dame", [100, 72.8, 47.7, 19.4]),
    team("Texas", [100, 50, 20, 8]),
    team("Boise State", [100, 30, 10, 2]),
    ...Array.from({ length: 8 }, (_, i) => team(`Team ${i}`, [50, 15 - i, 4, i === 7 ? 0 : 1])),
    team("New Mexico", [0, 0, 0, 0], 0),
  ];
}

describe("fieldIsSet", () => {
  it("is true only when exactly 12 teams are in every simulation and no one else in any", () => {
    expect(fieldIsSet(field())).toBe(true);
    const rows = field();
    rows[11] = { ...rows[11], CFP_First_Round: 97 };
    expect(fieldIsSet(rows)).toBe(false);
    expect(fieldIsSet([...field(), team("Indiana", [0, 0, 0, 0], 3)])).toBe(false);
    expect(fieldIsSet(field().slice(0, 11))).toBe(false);
    expect(fieldIsSet(undefined)).toBe(false);
  });

  it("needs the round-by-round odds", () => {
    const rows = field().map(({ CFP_Semifinals: _, ...row }) => row);
    expect(fieldIsSet(rows)).toBe(false);
  });
});

describe("cfpBracketLines", () => {
  it("gives each team's odds of every round ahead, most likely champion first", () => {
    const lines = cfpBracketLines(field());
    expect(lines).toHaveLength(12);
    expect(lines[0]).toEqual({
      team: "Georgia",
      text: "through to the quarterfinals; 87% to reach the semifinals, 67% to reach the national championship game, 52% to win the national championship",
    });
    expect(lines[4]).toEqual({
      team: "Team 0",
      text: "50% to reach the quarterfinals, 15% to reach the semifinals, 4% to reach the national championship game, 1% to win the national championship",
    });
    // No title chance: the rounds it can still reach, without "0% to win".
    expect(lines[11]).toEqual({
      team: "Team 7",
      text: "50% to reach the quarterfinals, 8% to reach the semifinals, 4% to reach the national championship game",
    });
  });

  it("follows the bracket as games are played", () => {
    const rows = field();
    rows[4] = team("Team 0", [100, 40, 15, 6]); // won its first-round game
    rows[5] = team("Team 1", [0, 0, 0, 0]); // lost it
    rows[0] = team("Georgia", [100, 100, 100, 100]);
    const lines = cfpBracketLines(rows);
    expect(lines[0]).toEqual({ team: "Georgia", text: "national champion" });
    expect(lines.find((l) => l.team === "Team 0")?.text).toBe(
      "through to the quarterfinals; 40% to reach the semifinals, 15% to reach the national championship game, 6% to win the national championship",
    );
    expect(lines[lines.length - 1]).toEqual({ team: "Team 1", text: "eliminated" });
  });

  it("is empty before the field is set", () => {
    expect(cfpBracketLines([team("Georgia", [100, 87, 67, 52]), team("Texas", [90, 50, 20, 8], 95)])).toEqual([]);
  });
});
