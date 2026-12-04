// The CFP odds page's teams in sentences (src/components/seo/CfpOddsSummary.tsx).
// Search Console (Nov 2026): /football/cfp/ showed for "cfp projections",
// "college football playoff predictor" and "cfp odds" at positions 9-11 with
// no text in its HTML, only the client-drawn table.
//
// Two modes, from the data alone:
// - Before selection: each contender's chance of making the playoff and of
//   winning the national championship.
// - Once the 12-team field is set (exactly 12 teams in every simulation, no
//   one else in any): the bracket odds, each team's chance of reaching each
//   remaining round, which is what searches turn to after selection Sunday
//   ("cfp bracket odds", "national championship odds").

import { formatPct } from "@/lib/team-summary";

/** The fields read here, from /cfp/All_Teams (percentages 0-100). */
export interface CfpOddsRow {
  team_name: string;
  /** Making the playoff: every team in the field plays in (or has a bye through) the first round. */
  CFP_First_Round: number;
  CFP_Quarterfinals?: number;
  CFP_Semifinals?: number;
  /** Reaching the national championship game. */
  CFP_Championship?: number;
  CFP_Champion: number;
}

export interface CfpOddsLine {
  team: string;
  text: string;
}

/** Most teams listed before selection: the 12-team field plus the closest teams outside it. */
export const MAX_TEAMS = 16;
export const FIELD_SIZE = 12;

const CERTAIN = 99.95;
const NONE = 0.05;

/** True once the simulations agree on the 12 teams in the playoff and have round-by-round odds. */
export function fieldIsSet(rows: readonly CfpOddsRow[] | undefined): boolean {
  const contenders = (rows ?? []).filter(
    (row) => typeof row.CFP_First_Round === "number" && row.CFP_First_Round >= NONE,
  );
  return (
    contenders.length === FIELD_SIZE &&
    contenders.every(
      (row) =>
        row.CFP_First_Round >= CERTAIN &&
        typeof row.CFP_Quarterfinals === "number" &&
        typeof row.CFP_Semifinals === "number" &&
        typeof row.CFP_Championship === "number",
    )
  );
}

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

const ROUNDS = [
  { key: "CFP_Quarterfinals", reached: "through to the quarterfinals", odds: "to reach the quarterfinals" },
  { key: "CFP_Semifinals", reached: "through to the semifinals", odds: "to reach the semifinals" },
  {
    key: "CFP_Championship",
    reached: "in the national championship game",
    odds: "to reach the national championship game",
  },
  { key: "CFP_Champion", reached: "national champion", odds: "to win the national championship" },
] as const;

function bracketText(row: CfpOddsRow): string {
  const pcts = ROUNDS.map((round) => row[round.key] ?? 0);
  // Furthest round every simulation reaches (a first-round bye or a win already played).
  let reached = -1;
  while (reached + 1 < ROUNDS.length && pcts[reached + 1] >= CERTAIN) reached += 1;
  if (reached === ROUNDS.length - 1) return ROUNDS[reached].reached;
  const ahead = ROUNDS.slice(reached + 1)
    .map((round, i) => ({ round, pct: pcts[reached + 1 + i] }))
    .filter(({ pct }) => pct >= NONE)
    .map(({ round, pct }) => `${formatPct(pct)} ${round.odds}`);
  if (ahead.length === 0) return "eliminated";
  return reached >= 0 ? `${ROUNDS[reached].reached}; ${ahead.join(", ")}` : ahead.join(", ");
}

/** The 12 teams in the field, most likely champion first, eliminated teams last. */
export function cfpBracketLines(rows: readonly CfpOddsRow[] | undefined): CfpOddsLine[] {
  if (!rows || !fieldIsSet(rows)) return [];
  const score = (row: CfpOddsRow) => ROUNDS.map((round) => row[round.key] ?? 0).reverse();
  return rows
    .filter((row) => row.CFP_First_Round >= NONE)
    .sort((a, b) => {
      const [sa, sb] = [score(a), score(b)];
      const i = sa.findIndex((v, j) => v !== sb[j]);
      return i < 0 ? 0 : sb[i] - sa[i];
    })
    .map((row) => ({ team: row.team_name, text: bracketText(row) }));
}
