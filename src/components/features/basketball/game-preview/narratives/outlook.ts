// Each team's numbers in sentences, for the game preview's server-rendered
// text (../GameOutlook.tsx):
// record, composite rank, NCAA tournament chances, and what a win or a loss
// in this game does to them. The interactive preview draws these in the
// browser; written out, they are what the page says to a search engine that
// no other prediction page has (2026-12-13).

import { earlierGamesSentence } from "./nextGameImpact";
import type { NextGameImpactData, NextGameMetrics } from "@/types/gamePreview";

/** The team_info fields used here (the /team response). */
export interface OutlookTeamInfo {
  overall_record?: string;
  conference_record?: string;
  kenpom_rank?: number;
  tournament_bid_pct?: number;
  average_seed?: number;
}

/** A percent as shown: whole numbers, but never "0%" or "100%". */
export function outlookPct(value: number): string {
  const rounded = Math.round(value);
  if (rounded >= 100) return ">99%";
  if (rounded <= 0) return "<1%";
  return `${rounded}%`;
}

function teamMetrics(
  impact: NextGameImpactData | null | undefined,
  field: "with_win" | "with_loss",
): NextGameMetrics | undefined {
  if (!impact?.game) return undefined;
  return (impact[field] as Record<string, NextGameMetrics> | undefined)?.[String(impact.team_id)];
}

/** The sentences about one team, in reading order (none without data). */
export function teamOutlookSentences(
  team: string,
  info: OutlookTeamInfo | null | undefined,
  impact: NextGameImpactData | null | undefined,
  isConferenceGame: boolean,
): string[] {
  const sentences: string[] = [];
  if (info?.overall_record) {
    const conf =
      info.conference_record && info.conference_record !== "0-0"
        ? ` (${info.conference_record} in conference play)`
        : "";
    const rank = info.kenpom_rank && info.kenpom_rank < 999
      ? ` and ranks #${info.kenpom_rank} in the composite ratings`
      : "";
    sentences.push(`${team} is ${info.overall_record}${conf}${rank}.`);
  }
  const bid = info?.tournament_bid_pct;
  if (typeof bid === "number") {
    const seed =
      info?.average_seed && info.average_seed > 0 && bid >= 25
        ? `, with an average projected seed of ${info.average_seed.toFixed(1)}`
        : "";
    sentences.push(`Their chance to make the NCAA Tournament is ${outlookPct(bid)}${seed}.`);
  }

  const win = teamMetrics(impact, "with_win");
  const loss = teamMetrics(impact, "with_loss");
  if (win && loss) {
    const before = earlierGamesSentence(impact?.earlier_games);
    if (before) sentences.push(before);
    const winBid = win.tournament_bid_pct;
    const lossBid = loss.tournament_bid_pct;
    if (typeof winBid === "number" && typeof lossBid === "number") {
      sentences.push(
        Math.abs(winBid - lossBid) < 1
          ? `This game barely moves their NCAA Tournament chances either way.`
          : `A win would put their NCAA Tournament chances at ${outlookPct(winBid)}; a loss would leave them at ${outlookPct(lossBid)}.`,
      );
    }
    if (isConferenceGame) {
      const winTop = win.first_seed_pct;
      const lossTop = loss.first_seed_pct;
      if (typeof winTop === "number" && typeof lossTop === "number" && Math.max(winTop, lossTop) >= 1) {
        sentences.push(
          `Their chance at the top seed in the conference tournament would be ${outlookPct(winTop)} with a win and ${outlookPct(lossTop)} with a loss.`,
        );
      }
    }
  }
  return sentences;
}
