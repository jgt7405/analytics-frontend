// hooks/useBasketballWhatIf.ts

import { useMutation } from "@tanstack/react-query";
import { apiUrl } from "@/api/urls";
import { logger } from "@/lib/logger";
import { retryWhatIf, whatIfError, whatIfFetch, whatIfRetryDelay } from "@/lib/whatif-request";

export interface GameSelection {
  game_id: number;
  winner_team_id: number;
}

export interface WhatIfRequest {
  conference: string;
  selections: GameSelection[];
  season?: string;
}

export interface WhatIfGame {
  game_id: number;
  date: string;
  home_team: string;
  away_team: string;
  home_team_id: number;
  away_team_id: number;
  home_probability: number;
  away_probability: number;
  conf_game: boolean;
  neutral_site?: boolean;
  home_logo_url?: string;
  away_logo_url?: string;
  home_team_logo?: string;
  away_team_logo?: string;
}

export interface WhatIfTeamResult {
  team_id: number;
  team_name: string;
  conference: string;
  logo_url?: string;
  avg_projected_conf_wins?: number;
  avg_conference_standing?: number;
  standing_1_prob?: number;
  standing_2_prob?: number;
  standing_3_prob?: number;
  standing_4_prob?: number;
  standing_5_prob?: number;
  standing_6_prob?: number;
  standing_7_prob?: number;
  standing_8_prob?: number;
  // Allow dynamic standing_N_prob keys for conferences with >8 teams
  [key: `standing_${number}_prob`]: number | undefined;
  // NCAA tournament projection fields (percentages, 0-100)
  tournament_bid_pct?: number;
  ncaa_auto_bid_pct?: number;
  ncaa_at_large_pct?: number;
  average_seed?: number | null;
  ncaa_seed_distribution?: Record<string, number>;
}

/** One D1 team's NCAA bid before/after the picks (all-teams view). */
export interface NcaaAllTeam {
  team_id: number;
  team_name: string;
  conference: string;
  logo_url: string;
  current_bid_pct: number;
  whatif_bid_pct: number;
  current_auto_pct: number;
  whatif_auto_pct: number;
  current_average_seed: number | null;
  whatif_average_seed: number | null;
}

export interface WhatIfMetadata {
  conference: string;
  num_scenarios: number;
  calculation_time: number;
  num_selections: number;
  num_conference_games: number;
  num_current_projections: number;
}

export interface ScenarioGameResult {
  game_id: number;
  date: string;
  away_team: string;
  home_team: string;
  away_team_id: number;
  home_team_id: number;
  winner: string;
  winner_id: number;
  loser: string;
  loser_id: number;
}

export interface ScenarioTeamStanding {
  team_id: number;
  team_name: string;
  conf_wins: number;
  conf_losses: number;
  seed: number;
}

export interface ScenarioResult {
  scenario_num: number;
  games: ScenarioGameResult[];
  game_outcomes: Record<number, [string, string]>;
  standings: ScenarioTeamStanding[];
}

export interface ValidationGameInfo {
  game_id: number;
  home_team: string;
  away_team: string;
  home_probability: number | null;
  away_probability: number | null;
}

export interface ValidationData {
  game_info: ValidationGameInfo[];
  team_names: string[];
  original_winners: Record<number, string[]>;
  whatif_winners: Record<number, string[]>;
  original_conf_wins: Record<number, Record<string, number>>;
  whatif_conf_wins: Record<number, Record<string, number>>;
  original_standings: Record<number, Record<string, number>>;
  whatif_standings: Record<number, Record<string, number>>;
}

export interface WhatIfResponse {
  data_with_ties: WhatIfTeamResult[];
  data_no_ties: WhatIfTeamResult[];
  current_projections_with_ties: WhatIfTeamResult[];
  current_projections_no_ties: WhatIfTeamResult[];
  games: WhatIfGame[];
  scenario_results: ScenarioResult[];
  validation_data: ValidationData | null;
  conference: string;
  num_scenarios: number;
  num_conference_games: number;
  num_current_projections: number;
  calculation_time: number;
  ncaa_available?: boolean;
  ncaa_all_teams?: NcaaAllTeam[];
}

interface BackendTeamResult {
  team_name: string;
  team_id: number;
  teamid?: number;
  conference: string;
  logo_url?: string;
  avg_projected_conf_wins?: number;
  avg_conference_standing?: number;
  standing_1_prob?: number;
  standing_2_prob?: number;
  standing_3_prob?: number;
  standing_4_prob?: number;
  standing_5_prob?: number;
  standing_6_prob?: number;
  standing_7_prob?: number;
  standing_8_prob?: number;
  [key: string]: unknown;
}

interface BackendGame {
  game_id: number;
  date: string;
  home_team: string;
  away_team: string;
  home_team_id: number;
  away_team_id: number;
  home_probability: number;
  away_probability: number;
  conf_game: boolean;
  neutral_site?: boolean;
  home_team_logo?: string;
  away_team_logo?: string;
  home_logo_url?: string;
  away_logo_url?: string;
}

interface BackendWhatIfResponse {
  data_with_ties: BackendTeamResult[];
  data_no_ties: BackendTeamResult[];
  current_projections_with_ties: BackendTeamResult[];
  current_projections_no_ties: BackendTeamResult[];
  games: BackendGame[];
  scenario_results: ScenarioResult[];
  validation_data: ValidationData | null;
  conference: string;
  num_scenarios: number;
  num_conference_games: number;
  num_current_projections: number;
  calculation_time: number;
  ncaa_available?: boolean;
  ncaa_all_teams?: NcaaAllTeam[];
}

const mapTeamResult = (team: BackendTeamResult): WhatIfTeamResult => {
  const result: WhatIfTeamResult = {
    team_id: team.team_id || (team.teamid as number) || 0,
    team_name: team.team_name,
    conference: team.conference,
    logo_url: (team.logo_url as string) || "",
    avg_projected_conf_wins: (team.avg_projected_conf_wins as number) || 0,
    avg_conference_standing: (team.avg_conference_standing as number) || 0,
    // NCAA tournament projection fields
    tournament_bid_pct: (team.tournament_bid_pct as number) ?? 0,
    ncaa_auto_bid_pct: (team.ncaa_auto_bid_pct as number) ?? 0,
    ncaa_at_large_pct: (team.ncaa_at_large_pct as number) ?? 0,
    average_seed: (team.average_seed as number | null) ?? null,
    ncaa_seed_distribution:
      (team.ncaa_seed_distribution as Record<string, number>) ?? {},
  };

  // Copy all standing_N_prob keys (supports conferences with >8 teams)
  for (const key of Object.keys(team)) {
    const match = key.match(/^standing_(\d+)_prob$/);
    if (match) {
      const typedKey = key as `standing_${number}_prob`;
      result[typedKey] = team[key] as number;
    }
  }

  return result;
};

const mapGame = (game: BackendGame): WhatIfGame => {
  // Convert filename to frontend logo path
  const getLogoUrl = (filename: string | undefined): string | undefined => {
    if (!filename) return undefined;
    // If it's already a full URL, use as-is
    if (filename.startsWith("http")) return filename;
    // If it's a filename, construct the public path
    return `/images/team_logos/${filename}`;
  };

  return {
    game_id: game.game_id,
    date: game.date,
    home_team: game.home_team,
    away_team: game.away_team,
    home_team_id: game.home_team_id,
    away_team_id: game.away_team_id,
    home_probability: game.home_probability,
    away_probability: game.away_probability,
    conf_game: game.conf_game,
    neutral_site: Boolean(game.neutral_site),
    home_logo_url: getLogoUrl(game.home_team_logo || game.home_logo_url),
    away_logo_url: getLogoUrl(game.away_team_logo || game.away_logo_url),
  };
};

const calculateBasketballWhatIf = async (
  request: WhatIfRequest,
): Promise<WhatIfResponse> => {
  // Remove season from the request body sent to the API
  const { season, ...requestBody } = request;

  const startedAt = Date.now();
  const response = await whatIfFetch(apiUrl("basketball.whatIf", {}, { season }), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    // lite mode skips scenario_results/debug_scenarios in the response.
    // The calculation itself is identical (same stored scenarios with the
    // selected games overridden); those fields are just never rendered, and
    // in-season they dominate the payload. Lite responses have games: [] -
    // the component keeps its already-loaded games list.
    body: JSON.stringify({ ...requestBody, lite: true }),
  }, startedAt);

  if (!response.ok) {
    const error = await whatIfError(response, startedAt, "Failed to calculate basketball what-if scenarios");
    logger.error("Basketball what-if API error:", { status: error.status });
    throw error;
  }

  const data = (await response.json()) as BackendWhatIfResponse;

  // Map the backend response to the frontend format
  const mappedData: WhatIfResponse = {
    data_with_ties: (data.data_with_ties || []).map(mapTeamResult),
    data_no_ties: (data.data_no_ties || []).map(mapTeamResult),
    current_projections_with_ties: (
      data.current_projections_with_ties || []
    ).map(mapTeamResult),
    current_projections_no_ties: (data.current_projections_no_ties || []).map(
      mapTeamResult,
    ),
    games: (data.games || []).map(mapGame),
    scenario_results: data.scenario_results || [],
    validation_data: data.validation_data || null,
    conference: data.conference,
    num_scenarios: data.num_scenarios,
    num_conference_games: data.num_conference_games,
    num_current_projections: data.num_current_projections,
    calculation_time: data.calculation_time,
    ncaa_available: data.ncaa_available ?? false,
    ncaa_all_teams: data.ncaa_all_teams ?? [],
  };

  return mappedData;
};

export const useBasketballWhatIf = () => {
  return useMutation<WhatIfResponse, Error, WhatIfRequest>({
    // Names the action in failed-request statistics (QueryProvider).
    mutationKey: ["basketball", "whatif"],
    mutationFn: calculateBasketballWhatIf,
    retry: retryWhatIf,
    retryDelay: whatIfRetryDelay,
  });
};
// Lightweight baseline for a conference: pre-computed projections and the
// remaining games, no simulations. Logos arrive as filenames and some teams
// as `teamid`; both are normalized here.
export const fetchBasketballWhatIfBaseline = async (
  conference: string,
): Promise<WhatIfResponse> => {
  const res = await fetch(apiUrl("basketball.whatIfBaseline"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conference }),
  });
  if (!res.ok) throw new Error(`Baseline fetch failed: ${res.status}`);
  const data = await res.json();

  const getLogoUrl = (filename?: string): string | undefined => {
    if (!filename) return undefined;
    if (filename.startsWith("http") || filename.startsWith("/")) return filename;
    return `/images/team_logos/${filename}`;
  };
  if (data.games) {
    data.games = data.games.map((g: Record<string, unknown>) => ({
      ...g,
      home_logo_url: getLogoUrl((g.home_team_logo || g.home_logo_url) as string | undefined),
      away_logo_url: getLogoUrl((g.away_team_logo || g.away_logo_url) as string | undefined),
    }));
  }
  const mapTeams = (teams: Record<string, unknown>[]) =>
    teams?.map((t) => ({ ...t, team_id: t.team_id || t.teamid || 0 })) ?? [];
  data.data_with_ties = mapTeams(data.data_with_ties);
  data.data_no_ties = mapTeams(data.data_no_ties);
  data.current_projections_with_ties = mapTeams(data.current_projections_with_ties);
  data.current_projections_no_ties = mapTeams(data.current_projections_no_ties);

  return data as WhatIfResponse;
};

/** The validation CSV for a conference and the user's game selections. */
export const fetchBasketballWhatIfValidationCsv = async (
  conference: string,
  selections: { game_id: number; winner_team_id: number }[],
): Promise<Blob> => {
  const res = await fetch(apiUrl("basketball.whatIfValidationCsv"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conference, selections }),
  });
  if (!res.ok) throw new Error(`CSV download failed: ${res.status}`);
  return res.blob();
};
