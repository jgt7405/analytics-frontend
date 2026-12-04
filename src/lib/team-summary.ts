// A team page's season outlook in plain sentences, from the data the page
// already fetches on the server (src/components/seo/TeamSeasonSummary.tsx).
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

function parseRecord(record: string | undefined): [number, number] | null {
  const match = record?.match(/^(\d+)-(\d+)/);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

function formatDate(status: string): string | null {
  const match = status.match(/^\d{4}-(\d{2})-(\d{2})$/);
  return match ? `${MONTHS[Number(match[1]) - 1]} ${Number(match[2])}` : null;
}

function venue(location: string | undefined): "vs" | "at" {
  return location?.toLowerCase() === "away" ? "at" : "vs";
}

/** Projected final record: current record plus the expected wins of the
 *  games left, or null when a game left has no win probability. */
export function projectedRecord(
  overallRecord: string | undefined,
  schedule: readonly SummaryGame[],
): { wins: number; losses: number; gamesLeft: number } | null {
  const record = parseRecord(overallRecord);
  const left = schedule.filter((game) => !PLAYED.has(game.status));
  if (!record || left.length === 0) return null;
  if (left.some((game) => typeof game.team_win_prob !== "number")) return null;
  const expected = left.reduce((sum, game) => sum + (game.team_win_prob as number), 0);
  const wins = Math.round(record[0] + expected);
  return { wins, losses: record[0] + record[1] + left.length - wins, gamesLeft: left.length };
}

function mostLikelySeed(distribution: Record<string, number> | null | undefined): [string, number] | null {
  const seeds = Object.entries(distribution ?? {}).filter(([seed]) => /^\d+$/.test(seed));
  if (seeds.length === 0) return null;
  return seeds.reduce((best, entry) => (entry[1] > best[1] ? entry : best));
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
): string[] {
  const team = info.team_name;
  const sentences: string[] = [];

  const rank = sport === "basketball" ? info.kenpom_rank : info.sagarin_rank;
  const rankText =
    rank && rank !== 999 ? `, ranked #${rank} by ${sport === "basketball" ? "KenPom" : "Sagarin"}` : "";
  if (info.overall_record && info.conference_record) {
    sentences.push(
      `${team} is ${info.overall_record} overall and ${info.conference_record} in ${conferenceName} play${rankText}.`,
    );
  }

  const projected = projectedRecord(info.overall_record, schedule);
  if (projected) {
    sentences.push(
      `With ${projected.gamesLeft} ${projected.gamesLeft === 1 ? "game" : "games"} left on its schedule, ${team} projects to finish about ${projected.wins}-${projected.losses}.`,
    );
  }

  if (sport === "basketball" && typeof info.tournament_bid_pct === "number") {
    let sentence = `${team}'s chance of making the NCAA tournament is ${formatPct(info.tournament_bid_pct)}`;
    const seed = mostLikelySeed(info.seed_distribution);
    if (info.tournament_bid_pct > 0 && info.average_seed && seed) {
      sentence += `, with an average projected seed of ${info.average_seed.toFixed(1)} (most often a ${seed[0]} seed, ${formatPct(seed[1])} of simulations)`;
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
        ? `, with a ${formatPct(next.team_win_prob * 100)} chance to win`
        : "";
    sentences.push(`Next game: ${venue(next.location)} ${next.opponent} on ${date}${odds}.`);
  }

  return sentences;
}
