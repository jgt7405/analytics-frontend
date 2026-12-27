import { BOWL_PICKS_TOTAL_POINTS, buildBowlPicksSheet, sheetDate, type BowlPicksResults } from "../bowl-picks-results";

const results = (overrides: Partial<BowlPicksResults> = {}): BowlPicksResults => ({
  season: "2026-27",
  picks: [
    { person: "Jeff", game: 1, winner: "Tulsa", points: 12 },
    { person: "Abe", game: 1, winner: "Kennesaw State", points: 3 },
    { person: "Abe", game: 9, winner: "Miami", points: 7 },
    { person: "Abe", game: 33, winner: "Miami", points: 40 },
  ],
  finals: [],
  ...overrides,
});

describe("buildBowlPicksSheet", () => {
  it("uses a winner entered by hand until the pipeline has the result, and ignores one that isn't in the game", () => {
    expect(buildBowlPicksSheet(results(), { 1: "Tulsa" })[0].Winner).toBe("Tulsa");
    expect(buildBowlPicksSheet(results(), { 1: "Alabama" })[0].Winner).toBe("");
    const fromPipeline = buildBowlPicksSheet(results({ finals: [{ winner: "Kennesaw State", loser: "Tulsa" }] }), { 1: "Tulsa" });
    expect(fromPipeline[0].Winner).toBe("Kennesaw State");
  });

  it("marks Tulsa the winner of game 1 by default", () => {
    expect(buildBowlPicksSheet(results())[0].Winner).toBe("Tulsa");
  });

  it("lays out every game with a Winner/Points pair for each person who saved picks, in the list's order", () => {
    const sheet = buildBowlPicksSheet(results(), {});
    expect(sheet).toHaveLength(47);
    expect(sheet[0]).toEqual({
      "#": "1",
      "Bowl Name": "Salute to Veterans Bowl",
      "Team 1": "Kennesaw State",
      "Team 2": "Tulsa",
      Winner: "",
      Date: "Tuesday Dec 15",
      Time: "5:30 PM",
      "TV Station": "ESPN",
      "Abe Winner": "Kennesaw State",
      "Abe Points": "3",
      "Jeff Winner": "Tulsa",
      "Jeff Points": "12",
    });
    expect(Object.keys(sheet[0]).filter((key) => key.endsWith(" Winner"))).toEqual(["Abe Winner", "Jeff Winner"]);
    expect(sheet[1]["Jeff Winner"]).toBe("");
    expect(sheet[1]["Jeff Points"]).toBe("");
    expect(sheet[32]["Team 2"]).toBe("Game 9 Winner");
  });

  it("takes winners from the finals by team name, in the list's spelling, and carries them into the CFP", () => {
    const sheet = buildBowlPicksSheet(
      results({
        finals: [
          { winner: "tulsa", loser: "Kennesaw State" },
          { winner: "Miami", loser: "Texas Tech" },
          { winner: "Miami", loser: "Utah" },
          { winner: "Hawaii", loser: "UNLV" }, // not a game here (UNLV plays San Diego State)
        ],
      }),
    );
    expect(sheet[0].Winner).toBe("Tulsa");
    expect(sheet[8].Winner).toBe("Miami");
    expect(sheet[32].Winner).toBe("Miami");
    expect(sheet[19].Winner).toBe("");
    expect(sheet[38].Winner).toBe("");
  });

  it("names a CFP game's teams as soon as the earlier games are decided", () => {
    const sheet = buildBowlPicksSheet(
      results({
        finals: [
          { winner: "Miami", loser: "Texas Tech" },
          { winner: "Miami", loser: "Utah" },
        ],
      }),
    );
    expect([sheet[32]["Team 1"], sheet[32]["Team 2"]]).toEqual(["Utah", "Miami"]);
    // The semifinal: one team known, the other quarterfinal not played.
    expect([sheet[45]["Team 1"], sheet[45]["Team 2"]]).toEqual(["Miami", "Game 38 Winner"]);
  });

  it("leaves a CFP game open until its teams are known", () => {
    const sheet = buildBowlPicksSheet(results({ finals: [{ winner: "Utah", loser: "Miami" }] }));
    expect(sheet[32].Winner).toBe("");
  });

  it("is empty of people when nobody has saved picks", () => {
    const sheet = buildBowlPicksSheet(results({ picks: [] }));
    expect(Object.keys(sheet[0])).toHaveLength(8);
  });
});

it("formats dates as the spreadsheet did", () => {
  expect(sheetDate("2027-01-01")).toBe("Friday Jan 1");
});

it("counts a full sheet's points: 1 to 40 plus the CFP's 40/60/80", () => {
  expect(BOWL_PICKS_TOTAL_POINTS).toBe(820 + 4 * 40 + 2 * 60 + 80);
});
