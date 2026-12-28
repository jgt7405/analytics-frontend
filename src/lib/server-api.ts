// src/lib/server-api.ts
// Server-side data fetching for SSR/ISR. Runs in Server Components only.
//
// The client API layer (src/services/*) talks to the relative "/api/proxy"
// route and references window.location, so it cannot run on the server. These
// helpers hit the backend directly and return the SAME JSON shape the client
// hooks expect, so the result can be handed to React Query as `initialData`.
// Each returns `undefined` on failure so the client can still fetch on mount.

import { PREVIEW_DAYS } from "@/lib/game-preview-seo";
import type { BowlWinProbability } from "@/lib/bowl-picks-probability";
import type {
  BasketballCompositeRatingsResponse,
  ConferenceTwvRangeResponse,
  StandingsApiResponse,
  TwvNeededResponse,
} from "@/types/basketball";
import type {
  CWVApiResponse,
  NCAATeamApiResponse,
  ScheduleApiResponse,
} from "@/types/basketball";
import type {
  SeedApiResponse,
  ConfTourneyApiResponse,
  TWVApiResponse,
} from "@/services/basketball-api";
import type {
  FootballStandingsApiResponse,
  FootballCFPApiResponse,
  FootballConfChampApiResponse,
  FootballSeedApiResponse,
  FootballCWVApiResponse,
  FootballScheduleResponse,
  FootballConferenceApiResponse,
  FootballTWVApiResponse,
} from "@/types/football";
import type { CfpSeedingBallot } from "@/hooks/useFootballCfpSeeding";
import type { TeamData } from "@/hooks/useBasketballTeamData";
import type { FootballTeamData } from "@/hooks/useFootballTeam";
import type { NCAAProjectionsResponse } from "@/hooks/useNCAAProjections";
import type { CombinedBasketballConfResponse } from "@/hooks/useBasketballConfData";
import type { PlayoffRankingsResponse } from "@/types/football";
import type { TeamListResponse } from "@/hooks/useTeamList";
import type { NextGameImpactData, UpcomingGame } from "@/types/gamePreview";
import { BACKEND_API_URL } from "@/config/env";
import { CACHE_POLICIES, cacheClassFor, sportCacheTag } from "@/lib/cache-policy";
import type { EndpointKey } from "@/api/endpoints";
import {
  backendRequest,
  endpointFor,
  type EndpointParams,
  type EndpointQuery,
} from "@/api/urls";
import { labelResponse, storedParams, storedQueryValue, teamLabel } from "@/lib/display-names";
import { logger } from "@/lib/logger";
import { stripNonD1ConfData } from "@/lib/nonD1";

const BACKEND = BACKEND_API_URL;

// How long a page waits for the backend before rendering without the data
// (the browser then fetches it through the proxy). A cache miss normally
// takes 0.1-0.6 s (docs/baselines); without a limit, a stalled Railway
// request held the page, and the click that asked for it, until the
// function timed out.
export const SERVER_FETCH_TIMEOUT_MS = 6000;

// For requests no visitor waits on (the sitemap, regenerated in the
// background): the upcoming-games list took ~10 s on a cold backend cache,
// so every regeneration left the game previews out (Dec 2026).
export const BACKGROUND_FETCH_TIMEOUT_MS = 30_000;

type FetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; status?: number };

// Fetches an endpoint from the backend directly, with the path, parameter
// rules and cache lifetime of its entry in src/api/endpoints.ts: the same
// freshness class the proxy uses for the CDN. Failed responses aren't cached
// by Next's data cache. A parameter that breaks its rule (e.g. a team name
// from the URL with a "/") fails without calling the backend. A request
// that outlives the timeout is left running rather than aborted, so it can
// still fill the data cache for the next visitor.
async function requestEndpoint<T>(
  key: EndpointKey,
  params: EndpointParams = {},
  query: EndpointQuery = {},
  timeoutMs = SERVER_FETCH_TIMEOUT_MS,
): Promise<FetchResult<T>> {
  // Display names, as in the proxy: labels in, labels out.
  const sport = endpointFor(key).sport;
  let request: ReturnType<typeof backendRequest>;
  try {
    request = backendRequest(
      key,
      storedParams(sport, params),
      Object.fromEntries(
        Object.entries(query).map(([name, value]) => [
          name,
          typeof value === "string" ? storedQueryValue(sport, name, value) : value,
        ]),
      ),
    );
  } catch (error) {
    logger.warn("Server fetch skipped", { key, error: String(error) });
    return { ok: false };
  }
  const cacheClass = cacheClassFor(request.endpoint, query.season);
  const response = fetch(`${BACKEND}${request.path}`, {
    next: { revalidate: CACHE_POLICIES[cacheClass].revalidate, tags: [sportCacheTag(sport)] },
    headers: { Accept: "application/json" },
  })
    .then(async (res): Promise<FetchResult<T>> =>
      res.ok
        ? { ok: true, data: labelResponse(sport, (await res.json()) as T, query.season) }
        : { ok: false, status: res.status },
    )
    .catch((): FetchResult<T> => ({ ok: false }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<FetchResult<T>>((resolve) => {
    timer = setTimeout(() => {
      logger.warn("Server fetch timed out", { key, timeoutMs });
      resolve({ ok: false });
    }, timeoutMs);
  });
  try {
    return await Promise.race([response, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchEndpoint<T>(
  key: EndpointKey,
  params: EndpointParams = {},
  query: EndpointQuery = {},
  timeoutMs = SERVER_FETCH_TIMEOUT_MS,
): Promise<T | undefined> {
  const result = await requestEndpoint<T>(key, params, query, timeoutMs);
  return result.ok ? result.data : undefined;
}

// Conference names travel with "_" for spaces, as the client sends them.
const conf = (conference: string) => ({ conference: conference.replace(/ /g, "_") });

// --- Basketball -------------------------------------------------------------
export const getStandingsServer = (c: string, season?: string) =>
  fetchEndpoint<StandingsApiResponse>("basketball.standings", conf(c), { season });
export const getSeedServer = (c: string, season?: string) =>
  fetchEndpoint<SeedApiResponse>("basketball.seed", conf(c), { season });
export const getNCAATourneyServer = (c: string, season?: string) =>
  fetchEndpoint<NCAATeamApiResponse>("basketball.ncaaTourney", conf(c), { season });
export const getConfTourneyServer = (c: string, season?: string) =>
  fetchEndpoint<ConfTourneyApiResponse>("basketball.confTourney", conf(c), { season });
export const getCWVServer = (c: string, season?: string) =>
  fetchEndpoint<CWVApiResponse>("basketball.cwv", conf(c), { season });
export const getScheduleServer = (c: string, season?: string) =>
  fetchEndpoint<ScheduleApiResponse>("basketball.confSchedule", conf(c), { season });
export const getTeamDataServer = (teamName: string) =>
  fetchEndpoint<TeamData>("basketball.team", { team: teamName });

// A team's saved win/loss impact for its game on `date` (YYYY-MM-DD), or
// undefined (not saved yet, or slow): the game preview's written outlook.
export const GAME_IMPACT_TIMEOUT_MS = 3000;
export const getGamePreviewImpactServer = (teamName: string, date: string) =>
  fetchEndpoint<NextGameImpactData>(
    "basketball.gamePreviewImpact",
    { team: teamName },
    { date },
    GAME_IMPACT_TIMEOUT_MS,
  );

// --- Football ---------------------------------------------------------------
export const getFootballStandingsServer = (c: string, season?: string) =>
  fetchEndpoint<FootballStandingsApiResponse>("football.standings", conf(c), { season });
export const getFootballCFPServer = (c: string, season?: string) =>
  fetchEndpoint<FootballCFPApiResponse>("football.cfp", conf(c), { season });
export const getFootballConfChampServer = (c: string, season?: string) =>
  fetchEndpoint<FootballConfChampApiResponse>("football.confChamp", conf(c), { season });
export const getFootballSeedServer = (c: string, season?: string) =>
  fetchEndpoint<FootballSeedApiResponse>("football.seed", conf(c), { season });
export const getFootballCfpSeedingServer = () =>
  fetchEndpoint<CfpSeedingBallot>("football.cfpSeeding");
export const getFootballCWVServer = (c: string, season?: string) =>
  fetchEndpoint<FootballCWVApiResponse>("football.cwv", conf(c), { season });
export const getFootballScheduleServer = (c: string, season?: string) =>
  fetchEndpoint<FootballScheduleResponse>("football.confSchedule", conf(c), { season });
export const getFootballTeamServer = (teamName: string) =>
  fetchEndpoint<FootballTeamData>("football.team", { team: teamName });

/**
 * JThom win probabilities for these teams' bowl and CFP games, from each
 * team's postseason schedule (/football/inputbowlpicks/<person>/). One team
 * per game is enough: its entry gives the opponent's chance too. A team
 * whose data doesn't arrive is left out, and its games show no number.
 */
export async function getBowlWinProbabilitiesServer(): Promise<BowlWinProbability[]> {
  // One small backend query for every postseason game (not ~40 team pages,
  // which kept the backend busy for seconds whenever these pages rebuilt).
  const data = await fetchEndpoint<{ probabilities?: BowlWinProbability[] }>(
    "football.bowlPicksProbabilities",
    {},
    {},
    BACKGROUND_FETCH_TIMEOUT_MS,
  );
  return (data?.probabilities ?? []).filter(
    (p) => typeof p.probability === "number" && Boolean(p.team) && Boolean(p.opponent),
  );
}

// --- Basketball tournament projections (no conference param) ----------------
export const getNCAAProjectionsServer = (season?: string) =>
  fetchEndpoint<NCAAProjectionsResponse>("basketball.ncaaProjections", {}, { season });

// --- Basketball game preview (each team's next game, ~100 KB) --------------
export const getBasketballUpcomingGamesServer = (timeoutMs = SERVER_FETCH_TIMEOUT_MS) =>
  fetchEndpoint<{ games?: UpcomingGame[]; conferences?: string[] }>(
    "basketball.upcomingGames",
    {},
    // Same query as the browser's (services/game-preview.ts): one cache entry.
    { next_only: "1", days: String(PREVIEW_DAYS) },
    timeoutMs,
  );

// --- One basketball conference's remaining conference games ----------------
// (its what-if page, src/components/seo/ConferenceRemainingGames.tsx)
export const getBasketballConferenceGamesServer = (c: string) =>
  fetchEndpoint<{ games?: UpcomingGame[] }>("basketball.upcomingGames", {}, {
    conference: c.replace(/ /g, "_"),
  });

// --- Football playoff rankings (season mode) ---------------------------------
// The backend path has no conference segment; the endpoint list maps the
// client's /All_Teams placeholder away (src/api/endpoints.ts).
export const getFootballPlayoffRankingsServer = (
  season?: string,
  mode?: "current",
) =>
  fetchEndpoint<PlayoffRankingsResponse>("football.playoffRankings", {}, { season, mode });

// --- Composite ratings (every team, current season) -------------------------
export const getBasketballCompositeRatingsServer = () =>
  fetchEndpoint<BasketballCompositeRatingsResponse>("basketball.compositeRatings");

// --- TWV by seed line over the simulated scenarios --------------------------
export const getBasketballTwvNeededServer = () =>
  fetchEndpoint<TwvNeededResponse>("basketball.twvNeeded");

// --- TWV each conference's games allow --------------------------------------
export const getBasketballConfTwvRangeServer = () =>
  fetchEndpoint<ConferenceTwvRangeResponse>("basketball.confTwvRange");

// --- TWV --------------------------------------------------------------------
export const getBasketballTWVServer = (c: string, season?: string) =>
  fetchEndpoint<TWVApiResponse>("basketball.twv", conf(c), { season });
export const getFootballTWVServer = (c: string, season?: string) =>
  fetchEndpoint<FootballTWVApiResponse>("football.twv", conf(c), { season });

// --- Basketball conf-data (two parallel fetches combined) -------------------
export type BasketballConfDataServerResult = CombinedBasketballConfResponse;
export const getBasketballConfDataServer = async (
  season?: string,
): Promise<BasketballConfDataServerResult | undefined> => {
  const [conferenceData, nonconfData] = await Promise.all([
    fetchEndpoint<CombinedBasketballConfResponse["conferenceData"]>(
      "basketball.conferenceData", {}, { season },
    ),
    fetchEndpoint<CombinedBasketballConfResponse["nonconfData"]>(
      "basketball.nonconfAnalysis", { conference: "All_Teams" }, { season },
    ),
  ]);
  if (!conferenceData || !nonconfData) return undefined;
  nonconfData.data?.sort((a, b) => b.total_twv_50 - a.total_twv_50);
  return stripNonD1ConfData({ conferenceData, nonconfData });
};

// --- Football conf-data -----------------------------------------------------
export const getFootballConfDataServer = (season?: string) =>
  fetchEndpoint<FootballConferenceApiResponse>("football.conferenceData", {}, { season });

// --- Team lists (the /teams grids and their SSR crawlable team index) -------
// The backend returns { data: [{ team_name, conference, ... }] }, the shape
// useTeamList expects. The link index needs only name + conference.
export interface TeamListEntry {
  team_name: string;
  conference: string;
}
export const getBasketballTeamsServer = (season?: string) =>
  fetchEndpoint<TeamListResponse>("basketball.teams", {}, { season });
export const getFootballTeamsServer = (season?: string) =>
  fetchEndpoint<TeamListResponse>("football.teams", {}, { season });

// --- Team pages -------------------------------------------------------------
// A team page has to tell "no such team" (the backend answers 404: a real
// 404 page) from "the backend didn't answer" (render anyway; the browser
// fetches the data), which fetchEndpoint's undefined can't.
export interface TeamPageData<T> {
  data?: T;
  missing: boolean;
}
async function teamPageData<T extends { team_info?: unknown }>(
  key: "basketball.team" | "football.team",
  teamName: string,
  query: EndpointQuery = {},
): Promise<TeamPageData<T>> {
  const result = await requestEndpoint<T>(key, { team: teamName }, query);
  if (result.ok) return { data: result.data, missing: !result.data?.team_info };
  return { missing: result.status === 404 };
}
export const getBasketballTeamPageServer = (teamName: string) =>
  teamPageData<TeamData>("basketball.team", teamName);
// Without the league-wide game lists (~95% of the answer): the page strips them
// from its HTML anyway, and the browser fetches them for its charts.
export const getFootballTeamPageServer = (teamName: string) =>
  teamPageData<FootballTeamData>("football.team", teamName, { league: "0" });

// A team's name as its sport's team list spells it: one response, cached for
// a day, covers every team, so this rarely waits on the backend; when it
// does, it waits at most TEAM_LIST_TIMEOUT_MS. Capitals are ignored, so a
// typed /basketball/team/purdue/ finds "Purdue" (the team page redirects to
// it; it was a 404, 2026-12-09). Null when no team matches, undefined when
// the list didn't load.
export const TEAM_LIST_TIMEOUT_MS = 500;
export async function listedTeamName(
  sport: "basketball" | "football",
  teamName: string,
): Promise<string | null | undefined> {
  const list = await requestEndpoint<TeamListResponse>(
    sport === "basketball" ? "basketball.teams" : "football.teams",
    {},
    {},
    TEAM_LIST_TIMEOUT_MS,
  );
  if (!list.ok) return undefined;
  const names = (list.data.data ?? []).map((team) => team.team_name);
  if (names.includes(teamName)) return teamName;
  const wanted = teamName.toLowerCase();
  return (
    names.find(
      (name) =>
        name.toLowerCase() === wanted || teamLabel(sport, name).toLowerCase() === wanted,
    ) ?? null
  );
}
