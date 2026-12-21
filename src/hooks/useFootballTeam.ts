// src/hooks/useFootballTeam.ts
import { api } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { queryCachePolicy } from "@/lib/cache-policy";

interface FootballTeamInfo {
  team_name: string;
  team_id: string;
  conference: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  overall_record: string;
  conference_record: string;
  cfp_bid_pct?: number;
  average_seed?: number;
  sagarin_rank?: number;
  rating?: number;
  seed_distribution: Record<string, number>;
  win_seed_counts: Array<{
    Seed: string | number;
    Percentage: number;
    Tournament_Status: string;
    Wins: number;
    Count: number;
    Conf_Champ_Pct?: number;
    At_Large_Pct?: number;
  }>;
  record_seed_counts?: Array<{
    Record: string;
    Seed: string | number;
    Percentage: number;
    Playoff_Status: string;
    Count: number;
    Conf_Champ_Pct?: number;
    At_Large_Pct?: number;
  }>;
}

interface FootballTeamGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  opponent_primary_color?: string;
  location: string;
  status: string;
  twv?: number;
  cwv?: number;
  sagarin_rank?: number;
  opp_rnk?: number;
  team_win_prob?: number;
  sag12_win_prob?: number;
  team_points?: number;
  opp_points?: number;
  team_conf?: string;
  team_conf_catg?: string;
}

// A bowl or CFP game. Kept out of `schedule` (which win values read) so it
// can't move them; the team schedule and schedule chart show it alongside the
// regular season, and schedule difficulty when the visitor includes it.
export interface FootballPostseasonGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  opponent_primary_color?: string;
  location: string;
  status: string;
  game_name?: string;
  opp_rnk?: number | null;
  team_points?: number | null;
  opp_points?: number | null;
  team_win_prob?: number | null;
  sag12_win_prob?: number | null;
  opp_rating?: number | null;
  conf?: string;
}

interface FootballLeagueGame {
  team: string;
  opponent: string;
  opponent_primary_color?: string;
  sag12_win_prob: number;
  opp_rating?: number;
  team_conf: string;
  team_conf_catg: string;
  status: string;
}

export interface FootballTeamData {
  team_info: FootballTeamInfo;
  schedule: FootballTeamGame[];
  // Bowl / CFP games, current season only; absent from older responses.
  postseason_schedule?: FootballPostseasonGame[];
  // Optional: omitted from the SSR payload to keep the crawlable HTML light;
  // the client refetches the full dataset (see initialDataUpdatedAt below).
  all_schedule_data?: FootballLeagueGame[];
  // Every team's bowl / CFP games, like all_schedule_data.
  all_postseason_data?: FootballLeagueGame[];
}

export const useFootballTeam = (
  teamName: string,
  season?: string,
  initialData?: FootballTeamData,
) => {
  return useQuery<FootballTeamData, Error>({
    queryKey: queryKeys.football.team(teamName, season),
    initialData,
    // SSR initialData omits the heavy league-wide all_schedule_data; mark it
    // immediately stale so the client refetches the full dataset on mount to
    // populate the charts that need it.
    initialDataUpdatedAt: initialData ? 0 : undefined,
    queryFn: () => api.getFootballTeam(teamName, season),
    enabled: !!teamName,
    ...queryCachePolicy("currentStandings"),
  });
};