// The season's bowl picks results (/football/26-27bowlpickresults/): the
// entry sheets people saved at /football/inputbowlpicks/<name>/ and the
// finished postseason games, laid out as the same wide sheet last season's
// spreadsheet gave /football/bowlpicks/ (one row per game, a "<Name> Winner"
// and "<Name> Points" pair per person), so that page's scoreboard, chart and
// table show it unchanged.
import {
  BOWL_PICK_GAMES,
  BOWL_PICK_MANUAL_WINNERS,
  BOWL_PICKS_PARTICIPANTS,
  ENTERED_POINTS_MAX,
  fixedPoints,
  type BowlTeamRef,
} from "@/config/bowl-picks-input";
import { teamKey } from "@/lib/bowl-picks-probability";
import type { BowlGameData } from "@/hooks/useFootballBowlPicks";

/** football/bowl-picks/results. */
export interface BowlPicksResults {
  season: string;
  picks: { person: string; game: number; winner: string; points: number | null }[];
  /** Finished postseason games, by the backend's team names. */
  finals: { winner: string; loser: string }[];
}

/** Points one full sheet carries: 1 to 40 once each plus the fixed CFP points. */
export const BOWL_PICKS_TOTAL_POINTS =
  (ENTERED_POINTS_MAX * (ENTERED_POINTS_MAX + 1)) / 2 +
  BOWL_PICK_GAMES.reduce((sum, game) => sum + (fixedPoints(game) ?? 0), 0);

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-15" -> "Tuesday Dec 15", the spreadsheet's date format. */
export function sheetDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${WEEKDAYS[date.getUTCDay()]} ${MONTHS[month - 1]} ${day}`;
}

const refLabel = (ref: BowlTeamRef): string => (typeof ref === "string" ? ref : `Game ${ref.winnerOf} Winner`);

export function buildBowlPicksSheet(
  results: BowlPicksResults,
  manualWinners: Readonly<Record<number, string>> = BOWL_PICK_MANUAL_WINNERS,
): BowlGameData[] {
  const finals = new Set(results.finals.map((game) => `${teamKey(game.winner)}|${teamKey(game.loser)}`));
  const beat = (team: string, opponent: string) => finals.has(`${teamKey(team)}|${teamKey(opponent)}`);

  const picks = new Map<string, Map<number, BowlPicksResults["picks"][number]>>();
  for (const pick of results.picks) {
    if (!picks.has(pick.person)) picks.set(pick.person, new Map());
    picks.get(pick.person)!.set(pick.game, pick);
  }
  // Everyone on the list who has saved a sheet, in the list's order.
  const people = BOWL_PICKS_PARTICIPANTS.filter((person) => picks.has(person));

  // Actual winners by game number, in the list's spelling, so they compare
  // equal to the picks. CFP games take their teams from earlier winners.
  const winners = new Map<number, string>();
  const team = (ref: BowlTeamRef): string | null =>
    typeof ref === "string" ? ref : (winners.get(ref.winnerOf) ?? null);

  return BOWL_PICK_GAMES.map((game) => {
    const team1 = team(game.team1);
    const team2 = team(game.team2);
    let winner = "";
    if (team1 && team2) {
      if (beat(team1, team2)) winner = team1;
      else if (beat(team2, team1)) winner = team2;
      // No result from the pipeline yet: a winner entered by hand.
      else if (manualWinners[game.number] === team1 || manualWinners[game.number] === team2) {
        winner = manualWinners[game.number];
      }
    }
    if (winner) winners.set(game.number, winner);

    const row: BowlGameData = {
      "#": String(game.number),
      "Bowl Name": game.bowl,
      // An earlier game's winner once it's known, "Game 9 Winner" until then.
      "Team 1": team1 ?? refLabel(game.team1),
      "Team 2": team2 ?? refLabel(game.team2),
      Winner: winner,
      Date: sheetDate(game.date),
      Time: game.time,
      "TV Station": game.tv,
    };
    for (const person of people) {
      const pick = picks.get(person)!.get(game.number);
      row[`${person} Winner`] = pick?.winner ?? "";
      row[`${person} Points`] = pick?.points != null ? String(pick.points) : "";
    }
    return row;
  });
}
