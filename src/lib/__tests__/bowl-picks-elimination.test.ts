import { isPredictionCorrectWithCascade, thisSeasonFeeders } from "../bowl-picks-elimination";
import { buildBowlPicksSheet, type BowlPicksResults } from "../bowl-picks-results";

const FIRST_ROUND: BowlPicksResults["finals"] = [
  { winner: "BYU", loser: "Indiana" },
  { winner: "Iowa", loser: "Tennessee" },
  { winner: "Texas", loser: "Boise State" },
  { winner: "Miami", loser: "Texas Tech" },
];
const sheet = (finals: BowlPicksResults["finals"]) => buildBowlPicksSheet({ season: "2026-27", picks: [], finals }, {});

/** true = right, false = wrong or knocked out, null = still open. */
const outcome = (game: number, pick: string, finals = FIRST_ROUND) => {
  const games = sheet(finals);
  return isPredictionCorrectWithCascade(game, pick, games[game - 1].Winner, games, thisSeasonFeeders);
};

it("reads this season's bracket from the game list", () => {
  expect(thisSeasonFeeders).toEqual({
    33: [9], 38: [7], 39: [6], 40: [8], 45: [39, 40], 46: [33, 38], 47: [45, 46],
  });
});

it("marks a pick wrong in every later round once its team loses", () => {
  for (const game of [33, 46, 47]) expect(outcome(game, "Texas Tech")).toBe(false);
  for (const game of [38, 46, 47]) expect(outcome(game, "Tennessee")).toBe(false);
  for (const game of [39, 45, 47]) expect(outcome(game, "Indiana")).toBe(false);
  for (const game of [40, 45, 47]) expect(outcome(game, "Boise State")).toBe(false);
});

it("leaves teams still playing open, byes included", () => {
  for (const game of [33, 46, 47]) for (const team of ["Miami", "Utah"]) expect(outcome(game, team)).toBeNull();
  expect(outcome(47, "Georgia")).toBeNull();
});

it("leaves every pick open before the first round", () => {
  expect(outcome(33, "Texas Tech", [])).toBeNull();
  expect(outcome(47, "Texas Tech", [])).toBeNull();
});

it("carries a quarterfinal result forward", () => {
  const finals = [...FIRST_ROUND, { winner: "Miami", loser: "Utah" }];
  expect(outcome(33, "Miami", finals)).toBe(true);
  expect(outcome(33, "Utah", finals)).toBe(false);
  expect(outcome(46, "Utah", finals)).toBe(false);
  expect(outcome(47, "Utah", finals)).toBe(false);
  expect(outcome(47, "Miami", finals)).toBeNull();
});

it("doesn't touch ordinary bowls that share last season's playoff numbers", () => {
  expect(outcome(44, "LSU", [{ winner: "Missouri", loser: "Baylor" }])).toBeNull();
});
