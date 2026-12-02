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

export const useCfpSeedingBallot = () =>
  useQuery({
    queryKey: queryKeys.football.cfpSeeding(),
    queryFn: () => getJson<CfpSeedingBallot>(apiUrl("football.cfpSeeding")),
    ...queryCachePolicy("live"),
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
    mutationFn: async (body: { client_id: string; order: string[]; g5_order: string[] }) => {
      const res = await fetch(apiUrl("football.cfpSeedingSubmit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw new Error(detail?.details || detail?.error || `Submit failed: ${res.status}`);
      }
      return (await res.json()) as CfpSeedingResult;
    },
  });
