import { BOWL_PICK_GAMES } from "@/config/bowl-picks-input";
import { BOWL_PICKS_PREGAME_CHANCES } from "@/config/bowl-picks-pregame";
import { buildBowlPicksSheet } from "@/lib/bowl-picks-results";
import { liveWinChances, pickChance, projectedTotals, type BowlWinChances } from "@/lib/bowl-picks-projection";

const game = (n: number) => BOWL_PICK_GAMES[n - 1];

const chances: BowlWinChances = {
  team1: { 1: 0.2, 9: 0.25 },
  cfp: {
    Utah: { cfpFirstRound: 1, cfpQuarterfinal: 0.6, cfpSemifinal: 0.3, cfpChampionship: 0.1 },
    "Texas Tech": { cfpFirstRound: 0.25, cfpQuarterfinal: 0.1, cfpSemifinal: 0.05, cfpChampionship: 0.01 },
    Miami: { cfpFirstRound: 0.75, cfpQuarterfinal: 0.3, cfpSemifinal: 0.1, cfpChampionship: 0.02 },
  },
};

// Jacob takes the underdogs, Newland the favorites.
function sheet(finals: { winner: string; loser: string }[] = []) {
  return buildBowlPicksSheet({
    season: "2026-27",
    picks: [
      { person: "Jacob", game: 1, winner: "Kennesaw State", points: 10 },
      { person: "Jacob", game: 33, winner: "Texas Tech", points: 40 },
      { person: "Newland", game: 1, winner: "Tulsa", points: 10 },
      { person: "Newland", game: 33, winner: "Utah", points: 40 },
    ],
    finals,
  }, {}); // no hand-entered winners: only the finals given here count
}

describe("pickChance", () => {
  it("uses the matchup probability for a set game", () => {
    expect(pickChance(game(1), "Kennesaw State", chances)).toBeCloseTo(0.2);
    expect(pickChance(game(1), "Tulsa", chances)).toBeCloseTo(0.8);
    expect(pickChance(game(1), "Alabama", chances)).toBe(0);
    expect(pickChance(game(1), "", chances)).toBe(0);
  });

  it("uses the team's round odds for a playoff game whose teams aren't set", () => {
    expect(pickChance(game(33), "Utah", chances)).toBeCloseTo(0.6);
    expect(pickChance(game(33), "Texas Tech", chances)).toBeCloseTo(0.1);
    expect(pickChance(game(33), "Georgia", chances)).toBe(0);
  });

  it("the pregame snapshot covers every set game", () => {
    for (const g of BOWL_PICK_GAMES) {
      if (typeof g.team1 === "string" && typeof g.team2 === "string") {
        expect(BOWL_PICKS_PREGAME_CHANCES.team1[g.number]).toBeDefined();
      }
    }
  });
});

describe("projectedTotals", () => {
  it("projects every game before any result", () => {
    const totals = projectedTotals(sheet(), ["Jacob", "Newland"], chances, 0);
    expect(totals.Jacob).toBeCloseTo(10 * 0.2 + 40 * 0.1);
    expect(totals.Newland).toBeCloseTo(10 * 0.8 + 40 * 0.6);
  });

  it("counts finished games and narrows the later rounds", () => {
    const rows = sheet([
      { winner: "Kennesaw State", loser: "Tulsa" },
      { winner: "Texas Tech", loser: "Miami" },
    ]);
    const totals = projectedTotals(rows, ["Jacob", "Newland"], chances, 9);
    // Jacob won game 1; Texas Tech won its first-round game, so it needs only
    // the quarterfinal: 0.1 / 0.25.
    expect(totals.Jacob).toBeCloseTo(10 + 40 * 0.4);
    expect(totals.Newland).toBeCloseTo(0 + 40 * 0.6);
  });

  it("gives a knocked-out team nothing", () => {
    const rows = sheet([{ winner: "Miami", loser: "Texas Tech" }]);
    const totals = projectedTotals(rows, ["Jacob"], chances, 9);
    expect(totals.Jacob).toBeCloseTo(10 * 0.2);
  });

  it("ignores results after countThrough", () => {
    const rows = sheet([{ winner: "Kennesaw State", loser: "Tulsa" }]);
    expect(projectedTotals(rows, ["Jacob"], chances, 0).Jacob).toBeCloseTo(10 * 0.2 + 40 * 0.1);
  });
});

describe("liveWinChances", () => {
  it("turns the CFP page's percent reaching each round into the chance of winning each round", () => {
    const live = liveWinChances(
      [{ team: "Kennesaw State", opponent: "Tulsa", probability: 0.15 }],
      [
        { team_name: "Texas", CFP_First_Round: 100, CFP_Quarterfinals: 96, CFP_Semifinals: 54, CFP_Championship: 12, CFP_Champion: 6 },
        { team_name: "Ohio State", CFP_First_Round: 0, CFP_Quarterfinals: 0, CFP_Semifinals: 0, CFP_Championship: 0, CFP_Champion: 0 },
      ] as never,
    );
    expect(live.team1[1]).toBeCloseTo(0.15);
    expect(live.cfp.Texas).toEqual({ cfpFirstRound: 0.96, cfpQuarterfinal: 0.54, cfpSemifinal: 0.12, cfpChampionship: 0.06 });
    expect(live.cfp["Ohio State"]).toBeUndefined();
  });
});
