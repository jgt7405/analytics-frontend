// The CFP odds page's teams in sentences (src/components/seo/CfpOddsSummary.tsx):
// each contender's chance of making the College Football Playoff and of
// winning the national championship, the numbers in the page's table. Search
// Console (Nov 2026): /football/cfp/ showed for "cfp projections", "college
// football playoff predictor" and "cfp odds" at positions 9-11 with no text in
// its HTML, only the client-drawn table.

import { formatPct } from "@/lib/team-summary";

/** The fields read here, from /cfp/All_Teams (percentages 0-100). */
export interface CfpOddsRow {
  team_name: string;
  /** Making the playoff: every team in the field plays in (or has a bye through) the first round. */
  CFP_First_Round: number;
  CFP_Champion: number;
}

export interface CfpOddsLine {
  team: string;
  text: string;
}

/** Most teams listed: the 12-team field plus the closest teams outside it. */
export const MAX_TEAMS = 16;

/** Contenders with at least a 1% chance of the playoff, most likely first. */
export function cfpOddsLines(rows: readonly CfpOddsRow[] | undefined): CfpOddsLine[] {
  return (rows ?? [])
    .filter((row) => typeof row.CFP_First_Round === "number" && row.CFP_First_Round >= 0.5)
    .sort((a, b) => b.CFP_First_Round - a.CFP_First_Round || b.CFP_Champion - a.CFP_Champion)
    .slice(0, MAX_TEAMS)
    .map((row) => {
      const title =
        row.CFP_Champion > 0 ? `, ${formatPct(row.CFP_Champion)} to win the national championship` : "";
      return { team: row.team_name, text: `${formatPct(row.CFP_First_Round)} to make the playoff${title}` };
    });
}
