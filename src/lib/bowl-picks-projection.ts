// Projected bowl picks totals from JThom win probabilities, for the results
// page's Points Projection chart (/football/26-27bowlpickresults/). Each
// pick is worth its points times the chance its team wins that game; a
// finished game counts the points actually won.
import { BOWL_PICK_GAMES, type BowlPickGame, type BowlRound } from "@/config/bowl-picks-input";
import { matchupProbability, teamKey, type BowlWinProbability } from "@/lib/bowl-picks-probability";
import type { BowlGameData } from "@/hooks/useFootballBowlPicks";
import type { FootballCFPTeam } from "@/types/football";

type CfpRound = Exclude<BowlRound, "bowl">;

/** A playoff team's chance (0-1) of winning its game in each round. Teams
 *  with a bye have 1 for the first round. */
export type CfpRoundChances = Record<CfpRound, number>;

export interface BowlWinChances {
  /** Team 1's chance (0-1) in each game whose two teams are set, by game number. */
  team1: Record<number, number>;
  /** By team name. */
  cfp: Record<string, CfpRoundChances>;
}

/** The live chances: each set matchup's probability and the CFP page's
 *  round-by-round odds (percent reaching each round). */
export function liveWinChances(
  probabilities: readonly BowlWinProbability[],
  cfpTeams: readonly FootballCFPTeam[],
): BowlWinChances {
  const team1: Record<number, number> = {};
  for (const game of BOWL_PICK_GAMES) {
    if (typeof game.team1 !== "string" || typeof game.team2 !== "string") continue;
    const p = matchupProbability(game.team1, game.team2, probabilities);
    if (p) team1[game.number] = p.team1;
  }
  const cfp: Record<string, CfpRoundChances> = {};
  for (const team of cfpTeams) {
    if (!(team.CFP_First_Round > 0)) continue;
    cfp[team.team_name] = {
      cfpFirstRound: team.CFP_Quarterfinals / 100,
      cfpQuarterfinal: team.CFP_Semifinals / 100,
      cfpSemifinal: team.CFP_Championship / 100,
      cfpChampionship: team.CFP_Champion / 100,
    };
  }
  return { team1, cfp };
}

/** What the finished games counted so far say about the playoff teams. */
interface Known {
  /** By teamKey: the last round the team won. */
  won: Map<string, CfpRound>;
  /** teamKeys of teams knocked out. */
  out: Set<string>;
}

function cfpChances(chances: BowlWinChances, team: string): CfpRoundChances | undefined {
  const key = teamKey(team);
  for (const [name, value] of Object.entries(chances.cfp)) if (teamKey(name) === key) return value;
  return undefined;
}

/** The chance (0-1) that `pick` wins `game`, given what is known. */
export function pickChance(game: BowlPickGame, pick: string, chances: BowlWinChances, known?: Known): number {
  if (!pick) return 0;
  const key = teamKey(pick);
  if (known?.out.has(key)) return 0;
  const p1 = chances.team1[game.number];
  if (typeof game.team1 === "string" && typeof game.team2 === "string" && p1 != null) {
    if (key === teamKey(game.team1)) return p1;
    if (key === teamKey(game.team2)) return 1 - p1;
    return 0;
  }
  if (game.round === "bowl") return 0.5; // no probability for this matchup
  const odds = cfpChances(chances, pick);
  if (!odds) return 0;
  // The odds are from before any result; a team that has already won a
  // round only needs to win the rounds after it.
  const wonRound = known?.won.get(key);
  const given = wonRound ? odds[wonRound] : 1;
  if (!(given > 0)) return odds[game.round];
  return Math.min(1, odds[game.round] / given);
}

const points = (row: BowlGameData, person: string) => parseInt(row[`${person} Points`] || "0", 10) || 0;

/**
 * Each person's projected total. Finished games among the first
 * `countThrough` games (by number; 0 = none) count the points won, and the
 * playoff teams' results there narrow the odds of later rounds; every other
 * game is projected from `chances`.
 */
export function projectedTotals(
  rows: readonly BowlGameData[],
  people: readonly string[],
  chances: BowlWinChances,
  countThrough: number,
): Record<string, number> {
  const known: Known = { won: new Map(), out: new Set() };
  const winners = new Map<number, string>();
  const teamOf = (ref: BowlPickGame["team1"]) => (typeof ref === "string" ? ref : winners.get(ref.winnerOf));
  for (const game of BOWL_PICK_GAMES) {
    if (game.number > countThrough) break;
    const winner = rows[game.number - 1]?.Winner?.trim();
    if (!winner) continue;
    winners.set(game.number, winner);
    if (game.round === "bowl") continue;
    const loser = [teamOf(game.team1), teamOf(game.team2)].find((t) => t && teamKey(t) !== teamKey(winner));
    if (loser) known.out.add(teamKey(loser));
    known.won.set(teamKey(winner), game.round);
  }

  const totals: Record<string, number> = Object.fromEntries(people.map((person) => [person, 0]));
  for (const game of BOWL_PICK_GAMES) {
    const row = rows[game.number - 1];
    if (!row) continue;
    const winner = game.number <= countThrough ? row.Winner?.trim() : "";
    for (const person of people) {
      const pick = row[`${person} Winner`]?.trim() ?? "";
      const chance = winner ? (pick && teamKey(pick) === teamKey(winner) ? 1 : 0) : pickChance(game, pick, chances, known);
      totals[person] += points(row, person) * chance;
    }
  }
  return totals;
}
