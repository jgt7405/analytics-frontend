// Whether a bowl pick is right, wrong or still open, counting a playoff pick
// wrong as soon as its team loses an earlier round. Shared by the results
// table and scoreboard (/football/26-27bowlpickresults/, /football/bowlpicks/).
import { BOWL_PICK_GAMES } from "@/config/bowl-picks-input";
import type { BowlGameData } from "@/hooks/useFootballBowlPicks";

/** Game number -> the earlier games whose winners play in it. */
export type GameFeeders = Readonly<Record<number, readonly number[]>>;

/** Last season's spreadsheet (/football/bowlpicks/). */
export const lastSeasonFeeders: GameFeeders = {
  44: [37, 38],
  45: [32, 39],
  46: [44, 45],
};

/** This season's, from the game list's "winner of" references. Until
 *  2026-12-27 last season's numbers were used here too, so a pick stayed
 *  open after its team was knocked out. */
export const thisSeasonFeeders: GameFeeders = Object.fromEntries(
  BOWL_PICK_GAMES.map((game) => [
    game.number,
    [game.team1, game.team2].flatMap((ref) => (typeof ref === "string" ? [] : [ref.winnerOf])),
  ]).filter(([, feeders]) => (feeders as number[]).length > 0),
);

/**
 * Resolve a team reference - could be a team name or "Game X Winner"
 */
const resolveTeamReference = (
  reference: string,
  allGames: readonly BowlGameData[],
): string | null => {
  // Check if it's a game reference like "Game 32 Winner"
  const match = reference.match(/Game (\d+) Winner/i);
  if (match) {
    const gameNum = parseInt(match[1], 10);
    const referencedGame = allGames[gameNum - 1];

    if (
      !referencedGame ||
      !referencedGame.Winner ||
      !referencedGame.Winner.trim()
    ) {
      return null; // Game not completed yet
    }

    return referencedGame.Winner;
  }

  // It's a direct team name
  return reference;
};

/**
 * Check if a predicted team advanced through all dependency games (recursive)
 */
const isTeamAdvanced = (
  predictedTeam: string,
  gameNumber: number,
  allGames: readonly BowlGameData[],
  feeders: GameFeeders,
): boolean | null => {
  if (!feeders[gameNumber]) {
    return true; // No dependencies, team is "advanced" for direct games
  }

  const dependencies = feeders[gameNumber];
  const normalizedPredicted = predictedTeam.toLowerCase().trim();

  // Check each dependency game
  for (const depGameNum of dependencies) {
    const depGame = allGames[depGameNum - 1];
    if (!depGame) continue;

    const team1 = resolveTeamReference(depGame["Team 1"], allGames);
    const team2 = resolveTeamReference(depGame["Team 2"], allGames);
    const winner = depGame.Winner;

    // If dependency game not completed, we can't determine advancement yet
    if (!winner || !winner.trim()) {
      // At least check if team is in this dependency game
      if (team1 && team2) {
        const normalizedTeam1 = team1.toLowerCase().trim();
        const normalizedTeam2 = team2.toLowerCase().trim();

        // Team is in this dependency game, so they could still advance
        if (
          normalizedPredicted === normalizedTeam1 ||
          normalizedPredicted === normalizedTeam2
        ) {
          continue; // Still possible
        } else {
          // Team is NOT in this dependency game
          // Check if they could have advanced through it via THAT game's dependencies
          const couldAdvanceThroughDep = isTeamAdvanced(
            predictedTeam,
            depGameNum,
            allGames,
            feeders,
          );
          if (couldAdvanceThroughDep === false) {
            // Team can't advance through this dependency path
            return false;
          }
          // Otherwise continue checking
          continue;
        }
      } else {
        // Dependency game not completed with unresolved teams (game references)
        // Still need to check if team could be eliminated via that chain
        const couldAdvanceThroughDep = isTeamAdvanced(
          predictedTeam,
          depGameNum,
          allGames,
          feeders,
        );
        if (couldAdvanceThroughDep === false) {
          // Team eliminated in dependency chain
          return false;
        }
        continue;
      }
    }

    // Dependency game is complete
    if (team1 && team2) {
      const normalizedTeam1 = team1.toLowerCase().trim();
      const normalizedTeam2 = team2.toLowerCase().trim();
      const normalizedWinner = winner.toLowerCase().trim();

      // Check if predicted team was in this dependency game
      if (
        normalizedPredicted === normalizedTeam1 ||
        normalizedPredicted === normalizedTeam2
      ) {
        // Predicted team WAS in this dependency game
        // Did they win?
        if (normalizedWinner !== normalizedPredicted) {
          // Team lost their dependency game - definitely eliminated
          return false;
        }
        // Team won their dependency game, continue checking other dependencies
      } else {
        // Team is NOT directly in this completed dependency game
        // Recursively check if they could have advanced through this game's dependencies
        const couldAdvanceThroughDep = isTeamAdvanced(
          predictedTeam,
          depGameNum,
          allGames,
          feeders,
        );
        if (couldAdvanceThroughDep === false) {
          // Team can't advance through this dependency path
          return false;
        }
      }
    }
  }

  // All dependency checks passed or inconclusive
  return true;
};

/**
 * Check if a prediction is correct with full cascade elimination logic
 * Returns:
 *   true = team won
 *   false = team lost OR eliminated by dependency
 *   null = game not completed yet, but team is not eliminated
 */
export const isPredictionCorrectWithCascade = (
  gameNumber: number,
  predictedWinner: string,
  actualWinner: string,
  allGames: readonly BowlGameData[],
  feeders: GameFeeders,
): boolean | null => {
  const game = allGames[gameNumber - 1];
  if (!game) return null;

  const normalizedPredicted = predictedWinner.toLowerCase().trim();

  // First, check if team is eliminated by a dependency REGARDLESS of whether this game is completed
  const isAdvanced = isTeamAdvanced(predictedWinner, gameNumber, allGames, feeders);

  if (isAdvanced === false) {
    // Team is definitely eliminated - they lost in a dependency game
    return false;
  }

  // Game not completed yet
  if (!actualWinner || actualWinner.trim() === "") {
    return null;
  }

  // Game IS completed - check the actual result
  // Resolve team references in Team 1 and Team 2
  const team1 = resolveTeamReference(game["Team 1"], allGames);
  const team2 = resolveTeamReference(game["Team 2"], allGames);

  // Check if predicted team is actually in this game
  if (!team1 || !team2) {
    return null;
  }

  const normalizedTeam1 = team1.toLowerCase().trim();
  const normalizedTeam2 = team2.toLowerCase().trim();

  // Check if predicted team is one of the competing teams
  if (
    normalizedPredicted !== normalizedTeam1 &&
    normalizedPredicted !== normalizedTeam2
  ) {
    // Predicted team is NOT in this game - wrong pick
    return false;
  }

  // Predicted team IS in the game - check if they won
  const normalizedActual = actualWinner.toLowerCase().trim();
  return normalizedActual === normalizedPredicted;
};
