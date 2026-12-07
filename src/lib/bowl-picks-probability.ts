// JThom win probabilities for the bowl picks entry sheet. They come from
// each team's postseason schedule (football/team/<name>: team_win_prob,
// the number the team page shows), collected on the server by
// getBowlWinProbabilitiesServer and matched to games by team name.

/** One team's JThom chance (0-1) of beating one postseason opponent. */
export interface BowlWinProbability {
  team: string;
  opponent: string;
  probability: number;
}

/** Lowercase letters and digits only, so "Hawai'i" matches "Hawaii". */
export const teamKey = (name: string): string => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");

/**
 * Each team's JThom win probability for the game between `team1` and
 * `team2`, from whichever team's schedule has it; null when neither does.
 */
export function matchupProbability(
  team1: string,
  team2: string,
  probabilities: readonly BowlWinProbability[] | undefined,
): { team1: number; team2: number } | null {
  if (!probabilities) return null;
  const a = teamKey(team1);
  const b = teamKey(team2);
  for (const entry of probabilities) {
    const team = teamKey(entry.team);
    const opponent = teamKey(entry.opponent);
    if (team === a && opponent === b) return { team1: entry.probability, team2: 1 - entry.probability };
    if (team === b && opponent === a) return { team1: 1 - entry.probability, team2: entry.probability };
  }
  return null;
}
