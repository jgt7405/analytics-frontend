// Summary of TWV and CWV over the season.

import { type TeamGameData } from "@/types/gamePreview";
import { isPlayed, ordinal } from "../metrics";

const signed = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}`;

/** A team's place in the all-teams TWV table. */
export interface TwvRank {
  rank: number;
  total: number;
}

/** What a TWV means in games: "won 1.5 more games than the 50th-rated team
 *  would be expected to against their schedule". */
function twvMeaning(twv: number): string {
  const games = Math.abs(twv).toFixed(1);
  if (games === "0.0") return "they've won about as many games as the 50th-rated team would be expected to against their schedule";
  const noun = games === "1.0" ? "game" : "games";
  return `they've won ${games} ${twv > 0 ? "more" : "fewer"} ${noun} than the 50th-rated team would be expected to against their schedule`;
}

export function buildWinValuesNarrative(
  awayTeam: string,
  homeTeam: string,
  awaySchedule: TeamGameData[],
  homeSchedule: TeamGameData[],
  awayTwvRank?: TwvRank | null,
  homeTwvRank?: TwvRank | null,
): string {
  const teamParagraph = (team: string, schedule: TeamGameData[], twvRank?: TwvRank | null) => {
    const played = schedule.filter(isPlayed);
    if (played.length === 0) {
      return (
        `${team} hasn't played yet, so TWV starts at 0. A win adds the chance the 50th-rated team would have lost that game; a loss subtracts the chance it would have won. ` +
        `CWV does the same for conference games against a .500 conference team, and starts with league play.`
      );
    }

    const latestTwv = played[played.length - 1].twv_50 ?? null;
    const confGames = played.filter((g) => g.cwv !== undefined && g.cwv !== null);
    const latestCwv =
      confGames.length > 0 ? (confGames[confGames.length - 1].cwv ?? null) : null;
    const parts: string[] = [];

    if (latestTwv !== null) {
      // The rank says how good it is; the meaning says what it is
      let twvDesc = `has a TWV of ${signed(latestTwv)}, which means ${twvMeaning(latestTwv)}.`;
      if (twvRank) twvDesc += ` That's ${ordinal(twvRank.rank)} best of ${twvRank.total} teams.`;

      // Trend needs a few games to mean anything
      const twvValues = played
        .filter((g) => g.twv_50 !== undefined && g.twv_50 !== null)
        .map((g) => g.twv_50!);
      let trend = "";
      if (twvValues.length > 3) {
        const maxTwv = Math.max(...twvValues);
        const minTwv = Math.min(...twvValues);
        if (Math.abs(latestTwv - maxTwv) < 0.3) trend = "It's near its season high.";
        else if (Math.abs(latestTwv - minTwv) < 0.3) trend = "It's near its season low.";
        else if (latestTwv > twvValues[Math.floor(twvValues.length / 2)])
          trend = "It's trending up.";
        else trend = `It's down from a peak of ${signed(maxTwv)}.`;
      }

      const lead =
        played.length < 5
          ? `After ${played.length} game${played.length === 1 ? "" : "s"}, ${team}`
          : team;
      parts.push(`${lead} ${twvDesc}`);
      if (trend) parts.push(trend);
    }

    if (latestCwv !== null) {
      const v = signed(latestCwv);
      let cwvDesc: string;
      if (latestCwv >= 2) cwvDesc = `CWV is very strong at ${v}`;
      else if (latestCwv >= 1) cwvDesc = `CWV is strong at ${v}`;
      else if (latestCwv >= 0.3) cwvDesc = `CWV is solid at ${v}`;
      else if (latestCwv > -0.3) cwvDesc = `CWV is about even with a .500 conference team at ${v}`;
      else if (latestCwv > -1) cwvDesc = `CWV is a bit below a .500 conference team at ${v}`;
      else cwvDesc = `CWV is well below a .500 conference team at ${v}`;

      const cwvValues = confGames.map((g) => g.cwv!);
      if (cwvValues.length > 3 && Math.abs(latestCwv - Math.max(...cwvValues)) < 0.3) {
        cwvDesc += ", near its season high";
      }
      parts.push(`${cwvDesc}.`);
    } else {
      parts.push(`CWV starts with conference play.`);
    }

    return parts.join(" ");
  };

  return `${teamParagraph(awayTeam, awaySchedule, awayTwvRank)}\n\n${teamParagraph(homeTeam, homeSchedule, homeTwvRank)}`;
}
