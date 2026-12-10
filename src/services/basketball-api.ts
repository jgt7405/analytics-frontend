// src/services/basketball-api.ts
// Basketball-specific API methods

import { monitoring } from "@/lib/unified-monitoring";
import {
  sanitizeInput,
  validateConference,
  validateCWV,
  validateSchedule,
  validateStandings,
} from "@/lib/validation";
import {
  CWVApiResponse,
  NCAATeamApiResponse,
  ScheduleApiResponse,
  StandingsApiResponse,
  BasketballWhatIfAnalysisResponse,
} from "@/types/basketball";
import { BaseApiClient } from "./shared-request";
import { logger } from "@/lib/logger";
import { apiPath } from "@/api/urls";
import type { CompareAnalysisResponse } from "@/types/compare-analysis";
import type { GamePreviewAnalysisResponse } from "@/types/game-preview-analysis";

// Basketball-specific response interfaces
export interface TWVApiResponse {
  data: Array<{
    team_name: string;
    team_id: string;
    logo_url: string;
    twv_50: number;
    actual_record: string;
    expected_record: string;
    rank: number;
  }>;
  conferences: string[];
}

export interface ConfTourneyApiResponse {
  data: Array<{
    team_name: string;
    team_id: string;
    logo_url: string;
    conf_tourney_pct: number;
    conf_champion_pct: number;
  }>;
  conferences: string[];
}

export interface SeedApiResponse {
  data: Array<{
    team_name: string;
    team_id: string;
    logo_url: string;
    ncaa_bid_pct?: number;
    tournament_bid_pct?: number;
    average_seed?: number;
    seed_distribution: Record<string, number>;
    first_four_out: number;
    next_four_out: number;
  }>;
  conferences: string[];
}

interface TeamDataApiResponse {
  team_info: {
    team_name: string;
    team_id: string;
    conference: string;
    logo_url: string;
    overall_record: string;
    conference_record: string;
  };
  schedule: Array<{
    date: string;
    opponent: string;
    location: string;
    status: string;
  }>;
  all_schedule_data?: Array<{
    team: string;
    opponent: string;
    rk50_win_prob: number;
    team_conf: string;
    team_conf_catg?: string;
    status: string;
  }>;
}

export interface UnifiedConferenceDataResponse {
  conferences: string[];
  data: Record<string, unknown>;
}

export class BasketballApiClient extends BaseApiClient {
  /** Usage of the sport's Compare Schedules page (either sport). */
  async getCompareAnalysis(
    sport: "basketball" | "football",
    days: string,
  ): Promise<CompareAnalysisResponse> {
    return this.request(
      apiPath(sport === "basketball" ? "basketball.compareAnalysis" : "football.compareAnalysis", {}, { days }),
      (data) => ({
        success: true,
        data: data as CompareAnalysisResponse,
        error: null,
      }),
    );
  }

  /** Which games and teams visitors open on the game preview page. */
  async getGamePreviewAnalysis(days: string): Promise<GamePreviewAnalysisResponse> {
    return this.request(
      apiPath("basketball.gamePreviewAnalysis", {}, { days }),
      (data) => ({
        success: true,
        data: data as GamePreviewAnalysisResponse,
        error: null,
      }),
    );
  }

  async getBasketballWhatIfAnalysis(
    days: string,
  ): Promise<BasketballWhatIfAnalysisResponse> {
    return this.request(
      apiPath("basketball.whatIfAnalysis", {}, { days }),
      (data) => ({
        success: true,
        data: data as BasketballWhatIfAnalysisResponse,
        error: null,
      }),
    );
  }

  async getStandings(
    conference: string,
    season?: string,
  ): Promise<StandingsApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(
      `🏀 Getting standings for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`,
    );

    monitoring.trackEvent({
      name: "standings_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(
      apiPath("basketball.standings", { conference: formattedConf }, { season }),
      validateStandings,
    );
  }

  async getCWV(
    conference: string,
    season?: string,
  ): Promise<CWVApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(`🏀 Getting CWV for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`);

    monitoring.trackEvent({
      name: "cwv_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(apiPath("basketball.cwv", { conference: formattedConf }, { season }), validateCWV);
  }

  async getSchedule(
    conference: string,
    season?: string,
  ): Promise<ScheduleApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(
      `🏀 Getting schedule for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`,
    );

    monitoring.trackEvent({
      name: "schedule_requested",
      properties: { conference: formattedConf, season },
    });

    const rawResponse = await this.request(
      apiPath("basketball.confSchedule", { conference: formattedConf }, { season }),
      validateSchedule,
    );

    // Backend now returns teams, team_logos, and summary directly
    return rawResponse as ScheduleApiResponse;
  }

  async getTWV(
    conference: string,
    season?: string,
  ): Promise<TWVApiResponse> {
    const sanitized = sanitizeInput(conference);

    if (sanitized !== "All Teams" && !validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf =
      sanitized === "All Teams" ? "All_Teams" : sanitized.replace(/ /g, "_");
    logger.debug(`🏀 Getting TWV for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`);

    monitoring.trackEvent({
      name: "twv_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(apiPath("basketball.twv", { conference: formattedConf }, { season }), (data) => ({
      success: true,
      data: data as TWVApiResponse,
      error: null,
    }));
  }

  async getConfTourney(
    conference: string,
    season?: string,
  ): Promise<ConfTourneyApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(
      `🏀 Getting conf tourney for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`,
    );

    monitoring.trackEvent({
      name: "conf_tourney_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(apiPath("basketball.confTourney", { conference: formattedConf }, { season }), (data) => ({
      success: true,
      data: data as ConfTourneyApiResponse,
      error: null,
    }));
  }

  async getNCAATourney(
    conference: string,
    season?: string,
  ): Promise<NCAATeamApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(
      `🏀 Getting NCAA tourney rounds for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`,
    );

    monitoring.trackEvent({
      name: "ncaa_tourney_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(apiPath("basketball.ncaaTourney", { conference: formattedConf }, { season }), (data) => ({
      success: true,
      data: data as NCAATeamApiResponse,
      error: null,
    }));
  }

  async getSeedData(
    conference: string,
    season?: string,
  ): Promise<SeedApiResponse> {
    const sanitized = sanitizeInput(conference);
    if (!validateConference(sanitized)) {
      throw new Error("Invalid conference name");
    }

    const formattedConf = sanitized.replace(/ /g, "_");
    logger.debug(`🏀 Getting seed data for: ${sanitized} -> ${formattedConf}${season ? ` (${season})` : ""}`);

    monitoring.trackEvent({
      name: "seed_requested",
      properties: { conference: formattedConf, season },
    });

    return this.request(apiPath("basketball.seed", { conference: formattedConf }, { season }), (data) => ({
      success: true,
      data: data as SeedApiResponse,
      error: null,
    }));
  }

  async getTeamData(teamName: string): Promise<TeamDataApiResponse> {
    logger.debug(`🏀 Getting team data for: ${teamName}`);

    const [teamData, scheduleData] = await Promise.all([
      this.request(apiPath("basketball.team", { team: teamName }), (data) => ({
        success: true,
        data: data as TeamDataApiResponse,
        error: null,
      })),
      this.request(apiPath("basketball.allScheduleData"), (data) => ({
        success: true,
        data: data as { data: NonNullable<TeamDataApiResponse["all_schedule_data"]> },
        error: null,
      })),
    ]);
    return { ...teamData, all_schedule_data: scheduleData.data };
  }

  async getUnifiedConferenceData(): Promise<UnifiedConferenceDataResponse> {
    logger.debug(`🏀 Getting unified conference data`);

    return this.request(apiPath("basketball.conferenceData"), (data) => ({
      success: true,
      data: data as UnifiedConferenceDataResponse,
      error: null,
    }));
  }
}
