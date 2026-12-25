import { useMutation, useQuery } from "@tanstack/react-query";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { queryKeys } from "@/lib/query-keys";

// /football/cfpseeding (backend app/api/football/cfp_seeding.py).

export interface CfpSeedingEntry {
  id: string;
  team_name: string;
  /** "W" / "L" for a title-game result, null for a team not playing. */
  result: "W" | "L" | null;
  logo_url: string;
  /** % chance the team wins its title game (null for a team not playing). */
  win_prob: number | null;
  /** The game's result once played. */
  played: "W" | "L" | null;
}

export interface CfpSeedingGame {
  team: string;
  opponent: string;
  team_prob: number;
  conference: string;
  group: "main" | "g5";
  winner: string | null;
}

export interface CfpOpponent {
  team_name: string;
  /** CFP rank 1-25, then FBS teams in composite rating order (26, 27, ...);
   *  null for FCS teams. Missing from older backend responses. */
  rank?: number | null;
  rating_rank: number | null;
  cfp_rank: number | null;
  logo_url?: string;
  /** The conference title game, added for a W / L entry (src/lib/cfp-seeding.ts). */
  title?: boolean;
}

export interface CfpTeamStats {
  /** Same sequence as CfpOpponent.rank. */
  rank?: number | null;
  wins: number;
  losses: number;
  rating: number | null;
  rating_rank: number | null;
  twv: number | null;
  cfp_twv: number | null;
  cfp_rank: number | null;
  logo_url?: string;
  /** TWV without a title-game loss (differs from twv once one is played). */
  twv_no_cg_loss?: number | null;
  /** TWV change if the team wins / loses its unplayed title game. */
  title_twv_win?: number | null;
  title_twv_loss?: number | null;
  /** ESPN's current strength of record / schedule ranks. */
  sor_rank?: number | null;
  sos_rank?: number | null;
  /** Best three wins, best first. */
  top_wins: CfpOpponent[];
  loss_list: CfpOpponent[];
}

export interface CfpSeedingBallot {
  ballot: string;
  /** Every title game is played: `entries` is the committee's final
   *  seeding and can't be reordered. Older responses don't have it. */
  locked?: boolean;
  /** Old single limit; main_max_move / g5_max_move replace it. */
  max_move: number;
  /** Seeds 1-11 distance limit (null = none: `pairs` set the range). */
  main_max_move?: number | null;
  /** null = no limit. */
  g5_max_move?: number | null;
  /** Seeds 1-11 (ahead, behind) rules. */
  pairs?: [string, string][];
  entries: CfpSeedingEntry[];
  g5_entries: CfpSeedingEntry[];
  win_before_loss: [string, string][];
  games: CfpSeedingGame[];
  /** Older backend responses don't have it. */
  team_stats?: Record<string, CfpTeamStats>;
  /** Composite rating per team (team summary's first-round win chances). */
  ratings?: Record<string, number>;
  /** The site's logistic: home win chance = 1 / (1 + e^-(home_logit + slope * diff)). */
  win_model?: { home_logit: number; slope: number };
}

export interface CfpSeedRow {
  team_name: string;
  logo_url: string | null;
  conference: string | null;
  /** % at seeds 1-12 (index 0 = seed 1). */
  seeds: number[];
  in_field: number;
  avg_seed: number | null;
}

export interface CfpSeedingResult {
  saved: boolean;
  seed_rows: CfpSeedRow[];
}

export interface CfpSeedingPlacement {
  id: string;
  avg_spot: number;
  spots: Record<string, number>;
}

export interface CfpSeedingCrowd {
  ballots: number;
  seed_rows: CfpSeedRow[];
  entries: CfpSeedingPlacement[];
  g5_entries: CfpSeedingPlacement[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export const useCfpSeedingBallot = (initialData?: CfpSeedingBallot) =>
  useQuery({
    queryKey: queryKeys.football.cfpSeeding(),
    initialData,
    // The server copy can be a stale cache hit: refetch on mount, as
    // useFootballSeed does.
    initialDataUpdatedAt: initialData ? 0 : undefined,
    queryFn: () => getJson<CfpSeedingBallot>(apiUrl("football.cfpSeeding")),
    ...queryCachePolicy("live"),
    // The move rules and starting order can change while a page is open
    // (2026-12-02: a tab opened before a rules deploy kept the old rules).
    // The site's default is never to refetch; this page checks again when
    // the tab regains focus and every 2 minutes while it's visible.
    refetchOnWindowFocus: true,
    refetchInterval: 2 * 60 * 1000,
  });

export const useCfpSeedingCrowd = (enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.football.cfpSeedingCrowd(),
    queryFn: () => getJson<CfpSeedingCrowd>(apiUrl("football.cfpSeedingCrowd")),
    enabled,
    ...queryCachePolicy("live"),
  });

export const useSubmitCfpSeeding = () =>
  useMutation({
    // Names the action in failed-request statistics (QueryProvider); it
    // showed up there as "action".
    mutationKey: ["football", "cfp-seeding-submit"],
    mutationFn: async (body: { client_id: string; order: string[]; g5_order: string[] }) => {
      const res = await fetch(apiUrl("football.cfpSeedingSubmit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw Object.assign(new Error(detail?.details || detail?.error || `Submit failed: ${res.status}`), { status: res.status });
      }
      return (await res.json()) as CfpSeedingResult;
    },
  });

export interface CfpSeedingStats {
  period: string;
  timezone: string;
  summary: {
    submissions: number;
    browsers: number;
    resubmissions: number;
    unique_ballots: number;
    ballots_counted: number;
    first_submission: string | null;
    latest_submission: string | null;
    last_hour: number;
    last_24h: number;
  };
  daily: { date: string; submissions: number; browsers: number }[];
  hourly: { hour: number; submissions: number }[];
  /** Seeds 1-11 entries in starting order; spots[i] = ballots with it at place i + 1. */
  entries: { id: string; default_spot: number; avg_spot: number | null; spots: number[]; moved_up: number; moved_down: number }[];
  /** G5 entries, most #1 choices first. */
  g5: { id: string; first: number; avg_spot: number | null }[];
  seed_rows: CfpSeedRow[];
  recent: { id: number; submitted_at: string; browser: string; moved: number; top: string[]; g5_top: string | null }[];
  entry_info: Record<string, { team_name: string; result: "W" | "L" | null; logo_url: string }>;
}

export const useCfpSeedingStats = (days: string) =>
  useQuery({
    queryKey: queryKeys.football.cfpSeedingStats(days),
    queryFn: () => getJson<CfpSeedingStats>(apiUrl("football.cfpSeedingStats", {}, { days })),
    ...queryCachePolicy("uncached"),
  });
