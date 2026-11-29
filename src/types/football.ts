// src/types/football.ts

export interface FootballStanding {
  team_name: string;
  team_id: string;
  logo_url: string;
  conference: string;
  primary_color?: string;
  secondary_color?: string;

  // Current records
  actual_conference_wins: number;
  actual_conference_losses: number;
  actual_conference_win_pct?: number;
  actual_total_wins: number;
  actual_total_losses: number;
  // Regular season only (no conference championship game); null on
  // archived seasons saved before the field existed
  actual_reg_season_wins?: number | null;
  actual_reg_season_losses?: number | null;
  actual_reg_conf_wins?: number | null;
  actual_reg_conf_losses?: number | null;
  actual_reg_conf_win_pct?: number | null;

  // Projections
  avg_standing: number;
  standings_distribution?: Record<string, number>;

  // No-ties standings projections
  standing_dist_no_ties?: Record<string, number>;
  conf_standing_no_ties_avg?: number;

  // Conference wins
  conf_wins_distribution?: Record<string, number>;
  conf_wins_proj?: number;

  // Percentile fields for box whisker chart
  wins_conf_05?: number;
  wins_conf_25?: number;
  wins_conf_50?: number;
  wins_conf_75?: number;
  wins_conf_95?: number;

  // Regular season wins fields
  reg_wins_distribution?: { [key: string]: number };
  avg_reg_season_wins?: number;
  avg_sag12_reg_season_wins?: number;
  reg_season_twv?: number;
  wins_reg_05?: number;
  wins_reg_25?: number;
  wins_reg_50?: number;
  wins_reg_75?: number;
  wins_reg_95?: number;

  // Playoff data
  playoff_bids?: number;
  conference_champion_bids?: number;
  at_large_bids?: number;
  first_four_out?: number;
  next_four_out?: number;
  playoff_bid_pct?: number;
  cfp_bid_pct?: number;
  average_seed?: number;

  // Conference championship
  Champ_Game?: number; // Championship game appearance percentage
  champion?: number;

  // TWV (Team Win Value)
  twv_avg?: number;

  // Simulation metadata
  total_scenarios: number;
  conference_id?: number;
  kenpom_rank?: number;
  net_rating?: number;

  // Data timestamps
  updated_at?: string;
  version_date?: string;
  is_current?: boolean;
}

export interface FootballStandingsApiResponse {
  data: FootballStanding[];
  conferences: string[];
}

export interface FootballTWVData {
  team_name: string;
  team_id: string;
  logo_url: string;
  twv: number;
  // CFP TWV halves: wins vs the rank-50 team (field names still say 25), losses vs rank 1, and their
  // sum. Null for seasons whose schedule predates them.
  twv_25_wins?: number | null;
  twv_1_losses?: number | null;
  cfp_twv?: number | null;
  // Global FBS ranks on each of those (rank above is on twv)
  twv_25_wins_rank?: number;
  twv_1_losses_rank?: number;
  cfp_twv_rank?: number;
  actual_record: string;
  expected_record: string;
  rank: number;
}

export interface FootballTWVApiResponse {
  data: FootballTWVData[];
  conferences: string[];
}

export interface FootballPlayoffData {
  team_name: string;
  team_id: string;
  logo_url: string;
  conference: string;
  playoff_bid_pct: number;
  average_seed: number;
  seed_distribution: Record<string, number>;
  conference_champion_bids: number;
  at_large_bids: number;
  first_four_out: number;
  next_four_out: number;
}

export interface FootballPlayoffApiResponse {
  data: FootballPlayoffData[];
  conferences: string[];
}

// CWV Related Types
export interface FootballCWVTeam {
  team_name: string;
  logo_url: string;
  cwv: number;
  current_record: string;
  est_avg_record: string;
  primary_color?: string;
  secondary_color?: string;
}

export interface FootballCWVGame {
  rank: number;
  team: string;
  win_prob: number;
  date?: string;
  status?: string;
  opponent?: string;
  location?: string;
  opponent_logo?: string;
}

export interface FootballCWVData {
  teams: FootballCWVTeam[];
  games: FootballCWVGame[];
}

export interface FootballCWVApiResponse {
  data: FootballCWVData;
  conferences: string[];
}

export interface FootballScheduleData {
  Loc: string;
  Team: string;
  Win_Pct: string;
  Win_Pct_Raw: number;
  games: Record<string, string>;
  conf_game: string | boolean;
}

export interface FootballScheduleResponse {
  data: FootballScheduleData[];
  teams: string[];
  team_logos: Record<string, string>;
  conferences: string[];
  summary: Record<
    string,
    {
      total_games: number;
      expected_wins: number;
      top_quartile: number;
      second_quartile: number;
      third_quartile: number;
      bottom_quartile: number;
    }
  >;
}


// Conference Championship Types
export interface FootballConfChamp {
  team_name: string;
  team_id: string;
  logo_url: string;
  Champ_Game: number; // Championship game appearance percentage
  Champion: number; // Championship win percentage
}

export interface FootballConfChampApiResponse {
  data: FootballConfChamp[];
  conferences: string[];
}

// CFP (College Football Playoff) Types
export interface FootballCFPTeam {
  team_name: string;
  team_id: string;
  logo_url: string;
  CFP_Champion: number;
  CFP_Championship: number;
  CFP_Semifinals: number;
  CFP_Quarterfinals: number;
  CFP_First_Round: number;
}

export interface FootballCFPApiResponse {
  data: FootballCFPTeam[];
  conferences: string[];
}

// Seed Data Types
export interface FootballSeedData {
  team_name: string;
  team_id: string;
  logo_url: string;
  cfp_bid_pct: number;
  average_seed: number;
  seed_distribution: Record<string, number>;
  first_four_out: number;
  next_four_out: number;
  conf_champ_overall_pct?: number; // NEW
  at_large_overall_pct?: number; // NEW
}

export interface FootballSeedApiResponse {
  data: FootballSeedData[];
  conferences: string[];
}

// Win-Seed Count Data Types
export interface FootballWinSeedCount {
  Wins: number;
  Seed: string | number;
  Playoff_Status: string;
  Count: number;
  Percentage: number;
  Conf_Champ_Pct?: number; // NEW
  At_Large_Pct?: number; // NEW
}

// Conference Data Types
export interface FootballConferenceData {
  conference_name: string;
  logo_url: string;
  average_bids: number;
  bid_distribution: Record<string, number>;
  teamcount: number;
  teams: string[];
  sagarin_min: number;
  sagarin_q25: number;
  sagarin_median: number;
  sagarin_q75: number;
  sagarin_max: number;
  winprob_min: number;
  winprob_q25: number;
  winprob_median: number;
  winprob_q75: number;
  winprob_max: number;
  primary_color?: string;
  secondary_color?: string;
  /** Each team's own win probability vs an average FBS team, highest first. */
  team_winprobs?: FootballConferenceTeamWinProb[];
}

export interface FootballConferenceTeamWinProb {
  team_name: string;
  win_prob: number;
  logo_url: string;
}

export interface FootballConferenceApiResponse {
  data: FootballConferenceData[];
}

// Teams Data Types
export interface FootballTeam {
  team_name: string;
  team_id: string;
  conference: string;
  logo_url: string;
  overall_record: string;
  conference_record: string;
  cfp_bid_pct: number;
  average_seed?: number;
}

export interface FootballTeamsApiResponse {
  data: FootballTeam[];
}

// Individual Team Data Types
export interface FootballTeamInfo {
  team_name: string;
  team_id: string;
  conference: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  overall_record: string;
  conference_record: string;
  cfp_bid_pct: number;
  average_seed?: number;
  seed_distribution: Record<string, number>;
  conf_champ_overall_pct?: number;
  at_large_overall_pct?: number;
  no_bid_pct?: number;
  // Add these missing properties:
  sagarin_rank?: number;
  win_seed_counts?: Array<{
    Seed: string | number;
    Percentage: number;
    Tournament_Status: string;
    Wins: number;
    Count: number;
    Conf_Champ_Pct?: number;
    At_Large_Pct?: number;
  }>;
}

export interface FootballTeamGame {
  date: string;
  opponent: string;
  opponent_logo: string;
  location: string;
  status: string;
  twv?: number;
  cwv?: number;
  sagarin_rank?: number;
  // Add these new fields:
  opp_rnk?: number;
  team_win_prob?: number;
  sag12_win_prob?: number;
  team_points?: number;
  opp_points?: number;
}

// Season Info rows - shared with basketball; see types/seasonHighlights.
export type {
  SeasonHighlightGame as FootballSeasonHighlightGame,
  SeasonHighlightsResponse as FootballSeasonHighlightsResponse,
} from "./seasonHighlights";

export interface FootballTeamData {
  team_info: FootballTeamInfo;
  schedule: FootballTeamGame[];
}

export interface FootballTeamApiResponse {
  team_info: FootballTeamInfo;
  schedule: FootballTeamGame[];
}

export interface ConferenceData {
  conference: string;
  teamcount: number;
  teams: string[];
  sagarin_min: number;
  sagarin_q25: number;
  sagarin_median: number;
  sagarin_q75: number;
  sagarin_max: number;
  totalbidsdistribution: Record<string, number>;
  averagebidsperscenario: number;
  created_date: string;
  created_timestamp: string;
  version_id: string;
  is_current: boolean;
}

export interface PlayoffTeam {
  rank: number;
  team_name: string;
  logo_url: string;
  conference: string;
  conf_logo_url?: string;
  twv: number;
  // TWV 12 (wins and losses vs the rank-12 team)
  post_champ_twv?: number;
  // CFP TWV (wins vs rank 50, losses vs rank 1) - the TWV that ranks
  cfp_twv?: number;
  record: string;
  bid_type: "Conference Champion" | "At-Large";
  cfp_bid_pct?: number;
  full_season_cfp_rating_avg?: number;
  blended_full_season_rating_avg?: number;
  cfp_score?: number;
  // Chance (0-100) of making the field starting from the CFP committee's
  // latest ranking; null on data from before it existed
  current_cfp_bid_pct?: number | null;
  cfp_committee_base?: number | null;
  CFP_First_Round?: number;
  CFP_Quarterfinals?: number;
  CFP_Semifinals?: number;
  CFP_Championship?: number;
  CFP_Champion?: number;
}

export interface BubbleTeam {
  position: number;
  rank?: number;
  team_name: string;
  logo_url: string;
  conference: string;
  conf_logo_url?: string;
  twv: number;
  // TWV 12 (wins and losses vs the rank-12 team)
  post_champ_twv?: number;
  // CFP TWV (wins vs rank 50, losses vs rank 1) - the TWV that ranks
  cfp_twv?: number;
  record: string;
  cfp_bid_pct?: number;
  full_season_cfp_rating_avg?: number;
  blended_full_season_rating_avg?: number;
  cfp_score?: number;
  // Chance (0-100) of making the field starting from the CFP committee's
  // latest ranking; null on data from before it existed
  current_cfp_bid_pct?: number | null;
  cfp_committee_base?: number | null;
}

export interface OtherTeam {
  rank: number;
  team_name: string;
  logo_url: string;
  conference: string;
  conf_logo_url?: string;
  twv: number;
  // TWV 12 (wins and losses vs the rank-12 team)
  post_champ_twv?: number;
  // CFP TWV (wins vs rank 50, losses vs rank 1) - the TWV that ranks
  cfp_twv?: number;
  record: string;
  cfp_bid_pct?: number;
  full_season_cfp_rating_avg?: number;
  blended_full_season_rating_avg?: number;
  cfp_score?: number;
  // Chance (0-100) of making the field starting from the CFP committee's
  // latest ranking; null on data from before it existed
  current_cfp_bid_pct?: number | null;
  cfp_committee_base?: number | null;
}

export interface PlayoffRankingsResponse {
  playoff_teams: PlayoffTeam[];
  first_four_out: BubbleTeam[];
  next_four_out: BubbleTeam[];
  other_teams?: OtherTeam[];
  last_updated?: string;
  // How the order was built. basis "committee": the projected final number
  // that starts from the CFP committee's latest ranking (season mode at the
  // default options); "formula": our own TWV/rating blend.
  ranking?: {
    metric: "cfp" | "twv12";
    twv_weight: number;
    basis?: "committee" | "formula";
  };
}

export interface ConferenceApiResponse {
  data: ConferenceData[];
}

// frontend/src/types/football.ts - Add these interfaces

export interface WhatIfGame {
  game_id: number;
  date: string;
  home_team: string;
  away_team: string;
  home_team_id: number;
  away_team_id: number;
  home_team_logo?: string;
  away_team_logo?: string;
  home_probability: number;
  away_probability: number;
  completed: boolean;
  conf_game: boolean;
  neutral_site?: boolean;
}

export interface WhatIfTeamResult {
  team_name: string;
  team_id: number;
  teamid?: number;
  conference: string;
  logo_url: string;
  avg_projected_conf_wins: number;
  avg_reg_season_wins: number;
  avg_conference_standing: number;
  conf_champ_game_played: number;
  conf_champ_game_won: number;
  conf_champ_pct: number;
  playoff_bid_pct: number;
  cfp_bid_pct: number;
  totalscenarios: number;
  // Computed fields for UI
  projected_total_wins: number;
  cfp_probability: number;
  // CFP bid-type breakdown (what-if only)
  auto_bid_pct?: number;
  atlarge_pct?: number;
  conf_champ_no_bid_pct?: number;
  // Aliases for compatibility
  projected_conf_wins?: number;
  avg_conf_standing?: number;
}

export interface AllTeamCFPEntry {
  team_id: number;
  team_name: string;
  conference: string;
  logo_url: string;
  cfp_probability: number;
  auto_bid_pct?: number;
  atlarge_pct?: number;
  conf_champ_no_bid_pct?: number;
}

/** One team's conference-title and CFP-seed odds on the what-if page
 *  (backend title_and_seeds). What-if fields are null before a calculation. */
export interface TitleSeedRow {
  team_id: number;
  team_name: string;
  conference: string;
  logo_url: string;
  in_title_game: boolean;
  title_current: number;
  title_whatif: number | null;
  /** % of simulated seasons at CFP seeds 1-12 (index 0 = seed 1). */
  seeds_current: number[];
  seeds_whatif: number[] | null;
  avg_seed_current: number | null;
  avg_seed_whatif: number | null;
}

export interface WhatIfResponse {
  success: boolean;
  data: WhatIfTeamResult[];
  current_projections: WhatIfTeamResult[];
  games: WhatIfGame[];
  all_teams_cfp?: AllTeamCFPEntry[];
  metadata: {
    conference: string;
    num_scenarios: number;
    calculation_time: number;
    num_selections: number;
    num_games: number;
    num_current_projections: number;
  };
}

// Filter and UI Types
export interface FootballFilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FootballLoadingState {
  isLoading: boolean;
  error: string | null;
  lastUpdated?: Date;
}

// Performance and Monitoring Types
export interface FootballPerformanceMetrics {
  renderTime: number;
  loadTime: number;
  componentCount: number;
}

export interface FootballApiMetrics {
  endpoint: string;
  duration: number;
  status: number;
  timestamp: number;
}

// Constants
export const FOOTBALL_CONFERENCES = [
  "ACC",
  "American",
  "American Athletic",
  "Atlantic Coast",
  "Big 12",
  "Big Ten",
  "Conference USA",
  "Independent",
  "MAC",
  "Mid-American",
  "Mountain West",
  "Pac-12",
  "SEC",
  "Southeastern",
  "Sun Belt",
] as const;

export const CFP_ROUNDS = [
  "CFP_First_Round",
  "CFP_Quarterfinals",
  "CFP_Semifinals",
  "CFP_Championship",
  "CFP_Champion",
] as const;

// Type unions
export type FootballConferenceType = (typeof FOOTBALL_CONFERENCES)[number];
export type CFPRound = (typeof CFP_ROUNDS)[number];

// Legacy type aliases for backward compatibility
export type FootballStandingsTeam = FootballStanding;
export type FootballStandingsResponse = FootballStandingsApiResponse;
export type FootballCWVResponse = FootballCWVApiResponse;
export type FootballConferenceName = string;
export type FootballTeamName = string;

// Utility types
export type FootballApiResponse<T> = {
  data: T;
  conferences: string[];
  success?: boolean;
  error?: string | null;
};

// Composite rating (10-system blend, see composite_methodology.md)
export interface CompositeRatingTeam {
  rank: number;
  team_name: string;
  conference: string;
  composite_rating: number;
  display_score: number;
  num_sources: number;
  sources: Record<string, number | null>;
  /** Latest AP Top 25 rank; null = unranked. Missing from older backends. */
  ap_rank?: number | null;
  /** Latest CFP committee rank; null = unranked. Missing from older backends. */
  cfp_rank?: number | null;
}

/** Week of the poll release the snapshot's ranks came from; null = not released. */
export interface CompositeRatingPollWeeks {
  ap_week: number | null;
  cfp_week: number | null;
}

export interface CompositeRatingSource {
  key: string;
  label: string;
  last_updated: string | null;
  source_url: string | null;
}

export interface CompositeRatingsResponse {
  teams: CompositeRatingTeam[];
  last_updated: string | null;
  requested_date?: string;
  sources?: CompositeRatingSource[];
  polls?: CompositeRatingPollWeeks;
  error?: string;
}

export interface CompositeRatingDatesResponse {
  dates: string[];
  error?: string;
}

export interface CompositeRatingsTimelineResponse {
  points: Array<{ date: string; team_name: string; ratings: Record<string, number | null> }>;
  error?: string;
}

export interface FootballWhatIfAnalysisResponse {
  period: string;
  timezone: string;
  logging_started: boolean;
  summary: {
    submissions: number;
    unique_scenarios: number;
    total_picks: number;
    average_picks: number;
    conferences: number;
    first_submission: string | null;
    latest_submission: string | null;
  };
  daily: Array<{ date: string; submissions: number; picks: number }>;
  hourly: Array<{ hour: number; submissions: number }>;
  conferences: Array<{ conference: string; submissions: number; picks: number }>;
  teams: Array<{
    team_id: string;
    team_name: string;
    conference: string | null;
    picks: number;
  }>;
  recent: Array<{
    id: number;
    submitted_at: string;
    conference: string;
    selection_count: number;
    result_source: "calculated" | "cache";
    calculation_ms: number | null;
  }>;
}
