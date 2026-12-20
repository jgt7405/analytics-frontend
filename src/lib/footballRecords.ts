import { FootballStanding } from "@/types/football";

/**
 * Regular-season records for the wins and standings pages.
 *
 * A conference championship game is postseason: it counts toward the records
 * on team pages (actual_total_* / actual_conference_*), but not on the wins
 * and standings pages, whose simulations leave it out too. Archived seasons
 * saved before the actual_reg_* fields existed fall back to the full record,
 * which is the same thing until championship week.
 */

export function regSeasonRecord(team: FootballStanding): {
  wins: number;
  losses: number;
} {
  return {
    wins: team.actual_reg_season_wins ?? team.actual_total_wins ?? 0,
    losses: team.actual_reg_season_losses ?? team.actual_total_losses ?? 0,
  };
}

export function regConfRecord(team: FootballStanding): {
  wins: number;
  losses: number;
  winPct: number | undefined;
} {
  if (team.actual_reg_conf_wins != null && team.actual_reg_conf_losses != null) {
    return {
      wins: team.actual_reg_conf_wins,
      losses: team.actual_reg_conf_losses,
      winPct: team.actual_reg_conf_win_pct ?? undefined,
    };
  }
  return {
    wins: team.actual_conference_wins ?? 0,
    losses: team.actual_conference_losses ?? 0,
    winPct: team.actual_conference_win_pct ?? undefined,
  };
}

/**
 * The team page's full-season record: its overall record (regular season
 * plus any conference championship game, from football_schedule) with the
 * bowl and CFP games added. The pipeline keeps those in their own table
 * (postseason_schedule), so they are never already counted. A game counts
 * once it has a W or L. Null when the overall record isn't "W-L".
 */
export function fullSeasonRecord(
  overallRecord: string,
  postseason: readonly { status: string }[],
): string | null {
  const match = /^(\d+)-(\d+)$/.exec(overallRecord.trim());
  if (!match) return null;
  const wins = Number(match[1]) + postseason.filter((g) => g.status === "W").length;
  const losses = Number(match[2]) + postseason.filter((g) => g.status === "L").length;
  return `${wins}-${losses}`;
}
