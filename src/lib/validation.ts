import type {
  CWVApiResponse,
  ScheduleApiResponse,
  StandingsApiResponse,
} from "@/types/basketball";
// zod/mini rather than the full "zod" API: these schemas run in the browser
// (basketball-api checks responses client-side), and mini's functional form
// tree-shakes to a fraction of the full API's bundle size.
import * as z from "zod/mini";

// ============================================================================
// Basic Input Validation Schemas
// ============================================================================

export const ConferenceSchema = z.string().check(
  z.minLength(1, "Conference is required"),
  z.maxLength(50, "Conference name too long"),
  z.regex(/^[a-zA-Z0-9\s\-]+$/, "Invalid conference name"),
);

export const TeamNameSchema = z.string().check(
  z.minLength(1, "Team name is required"),
  z.maxLength(100, "Team name too long"),
  z.regex(/^[a-zA-Z0-9\s\-&'().]+$/, "Invalid characters in team name"),
);

// ============================================================================
// API Response Schemas (Zod Validation)
// ============================================================================

const optNumber = z.optional(z.number());
const optString = z.optional(z.string());
const nonNegative = z.number().check(z.minimum(0));
const nonNegativeInt = z.int().check(z.minimum(0));

// Distributions arrive keyed by place/seed/wins, with numeric or numeric-string values.
const NumberRecord = z.record(
  z.string(),
  z.union([z.number(), z.pipe(z.string(), z.coerce.number())]),
);

// Standing schema with flexible optional fields
const StandingSchema = z.object({
  team_name: z.string(),
  // Was url().or(string()), which accepts any string.
  logo_url: z.string(),
  conference: z.string(),
  primary_color: optString,
  secondary_color: optString,
  total_scenarios: nonNegative,
  conference_record: z.string(),
  overall_record: optString,
  conference_wins: nonNegative,
  conference_losses: nonNegative,
  record: optString,
  avg_standing: z.number(),
  standings_distribution: NumberRecord,
  Conf_Standing_No_Ties_Avg: optNumber,
  Standing_Dist_No_Ties: z.optional(NumberRecord),
  avg_projected_conf_wins: z.number(),
  conf_wins_distribution: NumberRecord,
  wins_conf_percentiles: z.object({
    p5: z.number(),
    p25: z.number(),
    p50: z.number(),
    p75: z.number(),
    p95: z.number(),
  }),
  wins_conf_05: optNumber,
  wins_conf_25: optNumber,
  wins_conf_50: optNumber,
  wins_conf_75: optNumber,
  wins_conf_95: optNumber,
  tournament_bid_pct: optNumber,
  avg_seed: optNumber,
  seed_distribution: z.optional(NumberRecord),
  total_wins_distribution: z.optional(NumberRecord),
  avg_projected_total_wins: optNumber,
  wins_total_05: optNumber,
  wins_total_25: optNumber,
  wins_total_50: optNumber,
  wins_total_75: optNumber,
  wins_total_95: optNumber,
  reg_wins_distribution: z.optional(NumberRecord),
  avg_reg_season_wins: optNumber,
  avg_rk50_reg_season_wins: optNumber,
  reg_season_twv_50: optNumber,
  wins_reg_05: optNumber,
  wins_reg_25: optNumber,
  wins_reg_50: optNumber,
  wins_reg_75: optNumber,
  wins_reg_95: optNumber,
});

export const StandingsApiResponseSchema = z.object({
  data: z.array(StandingSchema),
  conferences: z.array(z.string()),
});

// CWV schemas
const CWVTeamSchema = z.object({
  team_name: z.string(),
  logo_url: z.string(),
  cwv: z.number(),
  current_record: z.string(),
  est_avg_record: z.string(),
  primary_color: optString,
  secondary_color: optString,
});

const CWVGameSchema = z.object({
  rank: z.int().check(z.minimum(1)),
  team: z.string(),
  // 0-100, same scale as football - the shared CWVTable tooltip rounds it
  // straight to a percent.
  win_prob: z.number().check(z.minimum(0), z.maximum(100)),
  date: optString,
  opponent: optString,
  opponent_logo: optString,
  location: optString,
  // "W"/"L" once played; unplayed games carry the game date (or "") from
  // bball_team_schedule, and CWVTable treats anything but W/L as unplayed.
  status: optString,
});

const CWVDataSchema = z.object({
  teams: z.array(CWVTeamSchema),
  games: z.array(CWVGameSchema),
});

export const CWVApiResponseSchema = z.object({
  data: CWVDataSchema,
  conferences: z.array(z.string()),
});

// Schedule schemas
const ScheduleDataSchema = z.object({
  Loc: z.string(),
  Team: z.string(),
  Win_Pct: optString,
  Win_Pct_Raw: optNumber,
  games: z.union([z.record(z.string(), z.string()), z.string()]),
});

const ScheduleSummarySchema = z.object({
  total_games: nonNegativeInt,
  expected_wins: nonNegative,
  top_quartile: nonNegativeInt,
  second_quartile: nonNegativeInt,
  third_quartile: nonNegativeInt,
  bottom_quartile: nonNegativeInt,
});

export const ScheduleApiResponseSchema = z.object({
  data: z.array(ScheduleDataSchema),
  teams: z.array(z.string()),
  team_logos: z.record(z.string(), z.string()),
  summary: z.record(z.string(), ScheduleSummarySchema),
  conferences: z.array(z.string()),
});

// ============================================================================
// Validation Result Type
// ============================================================================

interface ValidationResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

// ============================================================================
// Sanitization Helpers
// ============================================================================

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>"']/g, "");
}

export function validateConference(conference: string): boolean {
  try {
    if (conference === "All Teams" || conference === "All Tourney Teams") {
      return true;
    }
    ConferenceSchema.parse(conference);
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// API Response Validators (Using Real Zod Schemas)
// ============================================================================

export function validateStandings(
  data: unknown,
): ValidationResult<StandingsApiResponse> {
  try {
    const parsed = StandingsApiResponseSchema.safeParse(data);

    if (parsed.success) {
      return {
        success: true,
        data: parsed.data as StandingsApiResponse,
        error: null,
      };
    }

    const errorMessage = parsed.error.issues
      .map(
        (issue) =>
          `${issue.path.join(".")}: ${issue.message}`,
      )
      .join("; ");

    return {
      success: false,
      data: null,
      error: `Invalid standings data: ${errorMessage}`,
    };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: error instanceof Error ? error.message : "Validation failed",
    };
  }
}

export function validateCWV(data: unknown): ValidationResult<CWVApiResponse> {
  try {
    const parsed = CWVApiResponseSchema.safeParse(data);

    if (parsed.success) {
      return {
        success: true,
        data: parsed.data as CWVApiResponse,
        error: null,
      };
    }

    const errorMessage = parsed.error.issues
      .map(
        (issue) =>
          `${issue.path.join(".")}: ${issue.message}`,
      )
      .join("; ");

    return {
      success: false,
      data: null,
      error: `Invalid CWV data: ${errorMessage}`,
    };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: error instanceof Error ? error.message : "Validation failed",
    };
  }
}

export function validateSchedule(
  data: unknown,
): ValidationResult<ScheduleApiResponse> {
  try {
    const parsed = ScheduleApiResponseSchema.safeParse(data);

    if (parsed.success) {
      return {
        success: true,
        data: parsed.data as ScheduleApiResponse,
        error: null,
      };
    }

    const errorMessage = parsed.error.issues
      .map(
        (issue) =>
          `${issue.path.join(".")}: ${issue.message}`,
      )
      .join("; ");

    return {
      success: false,
      data: null,
      error: `Invalid schedule data: ${errorMessage}`,
    };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: error instanceof Error ? error.message : "Validation failed",
    };
  }
}
