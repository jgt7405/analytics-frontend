// A team page's season outlook in plain sentences, from the team's data and
// its conference's standings projection, fetched on the server
// (src/components/seo/TeamSeasonSummary.tsx). Only numbers the site shows
// (the team page's header and tables, the conference's standings page), so
// the text never disagrees with them: no projected record from the
// schedule's win probabilities, which the simulations don't match.
// Gives each team page text of its own, with the numbers people search for
// ("duke tournament odds", "rutgers football standings"). Search Console
// (Nov 2026): football team pages showed in results 1,119 times at an
// average position of 16.8 without a click, and Google left about a quarter
// of the team pages it crawled out of the index.

import type { Sport } from "@/config/seasons";

/** The fields read here, common to both sports' team responses. */
export interface SummaryTeamInfo {
  team_name: string;
  conference: string;
  overall_record?: string;
  conference_record?: string;
  kenpom_rank?: number | null;
  sagarin_rank?: number | null;
  tournament_bid_pct?: number | null;
  average_seed?: number | null;
  seed_distribution?: Record<string, number> | null;
  cfp_bid_pct?: number | null;
  conf_champ_overall_pct?: number | null;
  at_large_overall_pct?: number | null;
}

/** The team's row of its conference's standings projection
 *  (/standings/<conference>): the numbers its standings page shows. */
export interface SummaryStanding {
  /** Average finish in the simulations, ties sharing a place (1 = first). */
  avg_standing?: number | null;
  /** Finish -> % of simulations, ties sharing a place. Keys come as "1" or "1.0". */
  standings_distribution?: Record<string, number> | null;
  /** Average conference wins (basketball avg_projected_conf_wins, football conf_wins_proj). */
  projected_conf_wins?: number | null;
  /** Teams in the conference (this one included) whose finish is settled in
   *  the same place: 2 or more is a tie. */
  settled_place_teams?: number;
}

export interface SummaryGame {
  opponent: string;
  location?: string;
  /** "W" or "L" once played, else the game's date (YYYY-MM-DD). */
  status: string;
  /** 0-1. */
  team_win_prob?: number | null;
}

const PLAYED = new Set(["W", "L"]);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A percentage from 0-100, the way the site's tables round it. */
export function formatPct(pct: number): string {
  if (pct >= 99.5 && pct < 100) return "over 99%";
  if (pct > 0 && pct < 0.5) return "under 1%";
  return `${Math.round(pct)}%`;
}

/** "a 55%", "an 81%", "an over 99%". */
export function withArticle(pctText: string): string {
  return /^(8|1[18](?!\d)|over|under)/.test(pctText) ? `an ${pctText}` : `a ${pctText}`;
}

function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

function formatDate(status: string): string | null {
  const match = status.match(/^\d{4}-(\d{2})-(\d{2})$/);
  return match ? `${MONTHS[Number(match[1]) - 1]} ${Number(match[2])}` : null;
}

function venue(location: string | undefined): "vs" | "at" {
  return location?.toLowerCase() === "away" ? "at" : "vs";
}

function mostLikelySeed(distribution: Record<string, number> | null | undefined): [string, number] | null {
  const seeds = Object.entries(distribution ?? {}).filter(([seed]) => /^\d+$/.test(seed));
  if (seeds.length === 0) return null;
  return seeds.reduce((best, entry) => (entry[1] > best[1] ? entry : best));
}

export function firstPlacePct(distribution: Record<string, number> | null | undefined): number | null {
  if (!distribution) return null;
  const pct = distribution["1"] ?? distribution["1.0"];
  return typeof pct === "number" ? pct : null;
}

/** The place a team finishes in every simulation (its regular season is
 *  over), or null while it is still open. Exported for the caller's tie count. */
export function settledPlace(distribution: Record<string, number> | null | undefined): number | null {
  const entry = Object.entries(distribution ?? {}).find(([, pct]) => pct >= 99.95);
  const place = entry ? Number(entry[0]) : NaN;
  return Number.isInteger(place) && place >= 1 ? place : null;
}

// Projected conference wins and finish, from the standings projection. Left
// out before the simulations have run (an average finish of 0).
function standingText(
  team: string,
  standing: SummaryStanding | null | undefined,
  conferenceName: string,
): string | null {
  const settled = settledPlace(standing?.standings_distribution);
  if (settled !== null) {
    const tied = (standing?.settled_place_teams ?? 1) > 1 ? "tied for " : "";
    return `${team} finished ${tied}${ordinal(settled)} in the ${conferenceName} regular-season standings.`;
  }
  const avg = standing?.avg_standing;
  if (typeof avg !== "number" || !(avg >= 1)) return null;
  const wins = standing?.projected_conf_wins;
  const winsText = typeof wins === "number" && wins > 0 ? `${wins.toFixed(1)} ${conferenceName} wins and ` : "";
  let sentence = `${team} is projected for ${winsText}an average finish of ${avg.toFixed(1)} in the ${conferenceName} standings`;
  const first = firstPlacePct(standing?.standings_distribution);
  if (first !== null && first > 0) {
    sentence += `, with ${withArticle(formatPct(first))} chance of finishing first or tied for first`;
  }
  return `${sentence}.`;
}

/**
 * The outlook's sentences. `conferenceName` is the conference as people
 * search for it (src/lib/conference-pages.ts conferenceSearchName).
 */
export function teamSummarySentences(
  sport: Sport,
  info: SummaryTeamInfo,
  schedule: readonly SummaryGame[],
  conferenceName: string,
  standing?: SummaryStanding | null,
): string[] {
  const team = info.team_name;
  const sentences: string[] = [];

  const rank = sport === "basketball" ? info.kenpom_rank : info.sagarin_rank;
  // kenpom_rank and sagarin_rank are the composite rank (the backend kept the
  // old names; /<sport>/composite-ratings/).
  const rankText = rank && rank !== 999 ? `, ranked #${rank} in the composite ratings` : "";
  if (info.overall_record && info.conference_record) {
    sentences.push(
      `${team} is ${info.overall_record} overall and ${info.conference_record} in ${conferenceName} play${rankText}.`,
    );
  }

  const standingSentence = standingText(team, standing, conferenceName);
  if (standingSentence) sentences.push(standingSentence);

  if (sport === "basketball" && typeof info.tournament_bid_pct === "number") {
    let sentence = `${team}'s chance of making the NCAA tournament is ${formatPct(info.tournament_bid_pct)}`;
    const seed = mostLikelySeed(info.seed_distribution);
    if (info.tournament_bid_pct > 0 && info.average_seed) {
      sentence += `, with an average projected seed of ${info.average_seed.toFixed(1)}`;
      if (seed) sentence += ` (most often ${withArticle(seed[0])} seed, ${formatPct(seed[1])} of simulations)`;
    }
    sentences.push(`${sentence}.`);
  }

  if (sport === "football" && typeof info.cfp_bid_pct === "number") {
    let sentence = `${team}'s chance of making the College Football Playoff is ${formatPct(info.cfp_bid_pct)}`;
    if (
      info.cfp_bid_pct > 0 &&
      typeof info.conf_champ_overall_pct === "number" &&
      typeof info.at_large_overall_pct === "number"
    ) {
      sentence += ` (${formatPct(info.conf_champ_overall_pct)} as ${conferenceName} champion, ${formatPct(info.at_large_overall_pct)} at large)`;
    }
    sentences.push(`${sentence}.`);
  }

  const next = schedule.find((game) => !PLAYED.has(game.status));
  const date = next && formatDate(next.status);
  if (next && date) {
    const odds =
      typeof next.team_win_prob === "number"
        ? `, with ${withArticle(formatPct(next.team_win_prob * 100))} chance to win`
        : "";
    sentences.push(`Next game: ${venue(next.location)} ${next.opponent} on ${date}${odds}.`);
  }

  return sentences;
}
