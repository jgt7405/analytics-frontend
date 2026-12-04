// A basketball conference's projections in sentences, for its what-if page
// (/basketball/whatif/?conf=ACC, src/components/seo/ConferenceOutlook.tsx).
// The simulator itself is drawn in the browser, so without this the 32
// conference pages had the same text apart from their names; Search Console
// (Dec 2026) had most of them crawled or discovered but not indexed. Searches
// they target: "ACC tournament seeding scenarios", "Big East standings
// projections".

import { firstPlacePct, formatPct } from "@/lib/team-summary";

/** The fields read here, from /standings/<conf> (percentages 0-100). */
export interface OutlookRow {
  team_name: string;
  avg_standing: number;
  avg_projected_conf_wins: number;
  standings_distribution?: Record<string, number | string> | null;
  /** Average finish with the conference's tiebreakers applied. */
  Conf_Standing_No_Ties_Avg?: number | null;
}

export interface OutlookLine {
  team: string;
  text: string;
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function numbers(distribution: OutlookRow["standings_distribution"]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(distribution ?? {})) {
    const n = Number(value);
    if (Number.isFinite(n)) out[key] = n;
  }
  return out;
}

/** Every team, projected finish first: conference wins, regular-season title
 *  chance (shared titles counted), average finish with tiebreakers applied. */
export function conferenceOutlookLines(rows: readonly OutlookRow[] | undefined): OutlookLine[] {
  const finish = (row: OutlookRow) =>
    isNum(row.Conf_Standing_No_Ties_Avg) ? row.Conf_Standing_No_Ties_Avg : row.avg_standing;
  return (rows ?? [])
    .filter((row) => row.team_name && isNum(row.avg_projected_conf_wins) && isNum(finish(row)))
    .sort((a, b) => finish(a) - finish(b))
    .map((row) => {
      const parts = [`projected ${row.avg_projected_conf_wins.toFixed(1)} conference wins`];
      const first = firstPlacePct(numbers(row.standings_distribution));
      if (first !== null && first >= 0.05) {
        parts.push(`${formatPct(first)} chance of a first-place finish (outright or tied)`);
      }
      parts.push(
        isNum(row.Conf_Standing_No_Ties_Avg)
          ? `average finish ${row.Conf_Standing_No_Ties_Avg.toFixed(1)} with tiebreakers applied`
          : `average finish ${row.avg_standing.toFixed(1)}`,
      );
      return { team: row.team_name, text: parts.join(", ") };
    });
}
