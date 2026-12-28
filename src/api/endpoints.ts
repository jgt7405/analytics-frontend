// Every backend endpoint the site may call through /api/proxy, with its
// security boundary and behavior (docs/ARCHITECTURE_PLAN.md step 4). The proxy
// accepts only what is listed here: the path shape, the method, each path
// parameter's rule and the query parameters. Anything else is rejected.
//
// Adding an endpoint: add an entry here, then a client method or hook
// (src/services/AGENTS.md). The contract tests check the rest.
//
// Imported by server and client code: keep it free of runtime imports.

import type { CacheClass } from "@/lib/cache-policy";

export type Sport = "basketball" | "football";
export type HttpMethod = "GET" | "POST";

/**
 * How a `:param` path segment is validated and passed on. Values arrive
 * URL-decoded; they are re-encoded when the backend URL is built.
 * - `segment`: a conference or other name, passed on unchanged.
 * - `conference`: same characters, spaces become `_` (the backend's form).
 * - `team`: a team name, which may also contain `&`, `'` and parentheses
 *   ("Texas A&M", "St. John's", "Miami (OH)").
 */
export type ParamRule = "segment" | "conference" | "team";

export type QueryParam =
  | "season"
  | "mode"
  | "date"
  | "teams"
  | "days"
  | "next_only"
  | "metric"
  | "sport"
  | "scope"
  | "dimension"
  | "value"
  | "dimension2"
  | "value2"
  | "twv_weight"
  | "include_same_conf"
  | "conference"
  | "league";

export interface Endpoint {
  /** Unique id, `<sport>.<name>`. */
  key: string;
  sport: Sport;
  method: HttpMethod;
  /** Paths under /api/proxy/ without leading or trailing slashes; `:name`
   *  segments are parameters. The first is the one the site calls, the rest
   *  are older aliases kept working. */
  proxyPaths: readonly string[];
  /** Backend path under BACKEND_API_URL, with the same `:name` parameters. */
  backendPath: string;
  params: Readonly<Record<string, ParamRule>>;
  /** Query parameters forwarded to the backend; any other one is rejected. */
  allowedQuery: readonly QueryParam[];
  /** Backend request timeout in the proxy. */
  timeoutMs: number;
  /** Freshness class (src/lib/cache-policy.ts); an archived `?season=`
   *  makes a GET `historical`. */
  cacheClass: CacheClass;
  /** POST request body. */
  body?: "json" | "formData";
  response: "json" | "csv";
  /** The response can be streamed through unchanged (plan step 9). */
  passthroughEligible: boolean;
}

// --- Rules ------------------------------------------------------------------

const MAX_PARAM_LENGTH = 80;
const PARAM_PATTERNS: Record<ParamRule, RegExp> = {
  segment: /^[A-Za-z0-9_ .-]+$/,
  conference: /^[A-Za-z0-9_ .-]+$/,
  team: /^[\p{L}\p{N}_ .'&()-]+$/u,
};

export function isValidParam(rule: ParamRule, value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= MAX_PARAM_LENGTH &&
    PARAM_PATTERNS[rule].test(value) &&
    !/^\.+$/.test(value) // "." and ".." would walk up the backend path
  );
}

const QUERY_PATTERNS: Record<QueryParam, RegExp> = {
  season: /^\d{4}-\d{2}$/,
  mode: /^(season|current)$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  teams: /^[^<>{}\[\]\\/]{1,500}$/,
  // Analysis periods, and the game preview's upcoming-games window
  // (PREVIEW_DAYS in src/lib/game-preview-seo.ts: 14 since 2026-12-15).
  days: /^(hour|24h|yesterday|7|14|30|90|365|all)$/,
  next_only: /^1$/,
  metric: /^(cfp|twv12)$/,
  sport: /^(all|basketball|football|other)$/,
  scope: /^(all|current|archive)$/,
  dimension: /^(page|team|conference|source|channel)$/,
  value: /^(?!.*\.\.)[^<>{}\[\]]{1,240}$/,
  dimension2: /^(page|team|conference|source|channel)$/,
  value2: /^(?!.*\.\.)[^<>{}\[\]]{1,240}$/,
  twv_weight: /^(100|[1-9]?\d)$/,
  include_same_conf: /^1$/,
  conference: /^[A-Za-z0-9_ .-]{1,80}$/,
  // 0: a football team without the league-wide game lists.
  league: /^0$/,
};

export function isValidQueryValue(name: QueryParam, value: string): boolean {
  return QUERY_PATTERNS[name].test(value);
}

// --- The list ---------------------------------------------------------------

const S = 1000;
const GET_TIMEOUT = 30 * S;

function get<K extends string, S extends Sport>(
  key: K,
  sport: S,
  proxyPaths: readonly string[],
  backendPath: string,
  cacheClass: CacheClass,
  options: {
    params?: Record<string, ParamRule>;
    query?: readonly QueryParam[];
    response?: "json" | "csv";
  } = {},
): Endpoint & { key: `${S}.${K}` } {
  return {
    key: `${sport}.${key}`,
    sport,
    method: "GET",
    proxyPaths,
    backendPath,
    params: options.params ?? {},
    allowedQuery: options.query ?? ["season"],
    timeoutMs: GET_TIMEOUT,
    cacheClass,
    response: options.response ?? "json",
    passthroughEligible: true,
  };
}

function post<K extends string, S extends Sport>(
  key: K,
  sport: S,
  path: string,
  timeoutMs: number,
  options: { body?: "json" | "formData"; response?: "json" | "csv" } = {},
): Endpoint & { key: `${S}.${K}` } {
  return {
    key: `${sport}.${key}`,
    sport,
    method: "POST",
    proxyPaths: [path],
    backendPath: `/${path}`,
    params: {},
    allowedQuery: ["season"],
    timeoutMs,
    cacheClass: "scenario",
    body: options.body ?? "json",
    response: options.response ?? "json",
    passthroughEligible: false,
  };
}

const conference = { conference: "segment" } as const;
const conferenceUnderscored = { conference: "conference" } as const;
const team = { team: "team" } as const;

// Order matters only where two shapes of the same length could both match
// (e.g. `standings/:conference/history` before `standings/json/:conference`);
// the first match wins, and the contract tests check no route is shadowed.
export const ENDPOINTS = [
  // --- Basketball -----------------------------------------------------------
  get("teams", "basketball", ["basketball_teams", "teams", "basketball/teams"], "/basketball_teams", "referenceData"),
  get("conferenceData", "basketball", ["unified_conference_data", "basketball/conf-data"], "/unified_conference_data", "currentStandings"),
  get("conferenceDataHistory", "basketball", ["unified_conference_data/history"], "/unified_conference_data/history", "history"),
  get("standingsHistory", "basketball", ["standings/:conference/history"], "/standings/:conference/history", "history", { params: conferenceUnderscored }),
  get("standingsJson", "basketball", ["standings/json/:conference"], "/standings/json/:conference", "currentStandings", { params: conferenceUnderscored }),
  get("standings", "basketball", ["standings/:conference"], "/standings/:conference", "currentStandings", { params: conference }),
  get("cwv", "basketball", ["cwv/:conference"], "/cwv/:conference", "currentStandings", { params: conference }),
  get("confSchedule", "basketball", ["conf_schedule/:conference"], "/conf_schedule/:conference", "currentStandings", { params: conference }),
  get("twv", "basketball", ["twv/:conference"], "/twv/:conference", "currentStandings", { params: conference }),
  get("confTourneyHistory", "basketball", ["conf_tourney/:conference/history"], "/conf_tourney/:conference/history", "history", { params: conferenceUnderscored }),
  get("confTourney", "basketball", ["conf_tourney/:conference"], "/conf_tourney/:conference", "currentStandings", { params: conference }),
  get("seed", "basketball", ["seed/:conference"], "/seed/:conference", "currentStandings", { params: conference }),
  get("ncaaTourney", "basketball", ["ncaa_tourney/:conference"], "/ncaa_tourney/:conference", "currentStandings", { params: conference }),
  get("team", "basketball", ["team/:team"], "/team/:team", "currentStandings", { params: team }),
  get("allScheduleData", "basketball", ["basketball/all_schedule_data"], "/basketball/all_schedule_data", "currentStandings"),
  get("teamConfWinsHistory", "basketball", ["basketball/team/:team/history/conf_wins"], "/basketball/team/:team/history/conf_wins", "history", { params: team }),
  get("teamNcaaHistory", "basketball", ["basketball/ncaa/:team/history"], "/basketball/ncaa/:team/history", "history", { params: team }),
  get("nonconfAnalysis", "basketball", ["basketball/nonconf_analysis/:conference"], "/basketball/nonconf_analysis/:conference", "currentStandings", { params: conference, query: ["season", "include_same_conf"] }),
  get("confChampAnalysis", "basketball", ["basketball/conf_champ_analysis/:conference"], "/basketball/conf_champ_analysis/:conference", "currentStandings", { params: conference }),
  get("ncaaProjections", "basketball", ["basketball/ncaa-projections"], "/basketball/ncaa-projections", "currentStandings", { query: ["season", "mode"] }),
  // ?next_only=1: only games that are both teams' next game, all the site
  // uses (the full season list is ~4 MB, over the proxy's 2 MB cache limit);
  // &days=14 adds every game in the next 14 days (the game preview's pages,
  // PREVIEW_DAYS in src/lib/game-preview-seo.ts).
  get("upcomingGames", "basketball", ["basketball/upcoming_games"], "/basketball/upcoming_games", "live", { query: ["season", "next_only", "conference", "days"] }),
  get("compositeRatings", "basketball", ["basketball/composite_ratings"], "/basketball/composite_ratings", "currentStandings"),
  get("compositeRatingsTimeline", "basketball", ["basketball/composite_ratings/timeline"], "/basketball/composite_ratings/timeline", "history", { query: ["teams"] }),
  get("confTwvRange", "basketball", ["basketball/conf_twv_range"], "/basketball/conf_twv_range", "currentStandings"),
  get("twvNeeded", "basketball", ["basketball/twv_needed"], "/basketball/twv_needed", "currentStandings"),
  get("seasonHighlights", "basketball", ["basketball/season_highlights"], "/basketball/season_highlights", "currentStandings"),
  get("statisticsAnalysis", "basketball", ["statistics/analysis"], "/statistics/analysis", "uncached", { query: ["days", "sport", "scope", "dimension", "value", "dimension2", "value2"] }),
  // The statistics page's second section; same filters as statisticsAnalysis.
  get("statisticsInsights", "basketball", ["statistics/insights"], "/statistics/insights", "uncached", { query: ["days", "sport", "scope", "dimension", "value", "dimension2", "value2"] }),
  get("whatIfAnalysis", "basketball", ["basketball/whatif/analysis"], "/basketball/whatif/analysis", "live", { query: ["days"] }),
  get("compareAnalysis", "basketball", ["basketball/compare/analysis"], "/basketball/compare/analysis", "live", { query: ["days"] }),
  // One team's saved win/loss impact for its game on ?date= (never
  // calculated here; 404 until the nightly precompute saved it): the game
  // preview's server-rendered text.
  get("gamePreviewImpact", "basketball", ["basketball/game_preview/impact/:team"], "/basketball/game_preview/impact/:team", "live", { params: team, query: ["date"] }),
  get("gamePreviewAnalysis", "basketball", ["basketball/game_preview/analysis"], "/basketball/game_preview/analysis", "live", { query: ["days"] }),
  // Chart page's "Download Team Schedule": the whole schedule table as a file.
  get("teamScheduleCsv", "basketball", ["basketball/team_schedule/csv"], "/basketball/team_schedule/csv", "currentStandings", { query: [], response: "csv" }),

  post("whatIf", "basketball", "basketball/whatif", 120 * S),
  post("whatIfBaseline", "basketball", "basketball/whatif/baseline", 60 * S),
  post("nextGameImpact", "basketball", "basketball/whatif/next-game-impact", 120 * S),
  post("whatIfValidationCsv", "basketball", "basketball/whatif/validation-csv", 300 * S, { response: "csv" }),
  post("chartUpload", "basketball", "basketball/chart/upload", 300 * S, { body: "formData" }),
  post("statisticsEvent", "basketball", "statistics/event", 10 * S),

  // --- Football -------------------------------------------------------------
  get("teams", "football", ["football_teams", "football/teams"], "/football_teams", "referenceData"),
  get("conferenceData", "football", ["football_conf_data", "football/conf-data"], "/football_conf_data", "currentStandings"),
  get("conferenceDataHistory", "football", ["football_conf_data/history"], "/football_conf_data/history", "history"),
  get("standingsHistory", "football", ["football/standings/:conference/history"], "/football/standings/:conference/history", "history", { params: conferenceUnderscored }),
  get("standings", "football", ["football/standings/:conference"], "/football/standings/:conference", "currentStandings", { params: conference }),
  get("cwv", "football", ["football/cwv/:conference"], "/football/cwv/:conference", "currentStandings", { params: conference }),
  get("confSchedule", "football", ["football/conf_schedule/:conference"], "/football/conf_schedule/:conference", "currentStandings", { params: conference }),
  get("twv", "football", ["football/twv/:conference"], "/football/twv/:conference", "currentStandings", { params: conference }),
  get("confChamp", "football", ["football/conf_champ/:conference", "football/conf-champ/:conference"], "/football/conf_champ/:conference", "currentStandings", { params: conference }),
  get("seed", "football", ["football_seed/:conference", "football/seed/:conference"], "/football_seed/:conference", "currentStandings", { params: conference }),
  get("cfpHistory", "football", ["cfp/:team/history", "football/cfp/:team/history"], "/cfp/:team/history", "history", { params: team }),
  get("cfp", "football", ["cfp/:conference", "football/cfp/:conference"], "/cfp/:conference", "currentStandings", { params: conference }),
  get("team", "football", ["football_team/:team", "football/team/:team"], "/football_team/:team", "currentStandings", {
    params: team,
    query: ["season", "league"],
  }),
  get("teamConfWinsHistory", "football", ["football/team/:team/history/conf_wins"], "/football/team/:team/history/conf_wins", "history", { params: team }),
  // The site sends `All_Teams` as a placeholder; the backend path has none.
  get("playoffRankings", "football", ["football/playoff_rankings/All_Teams"], "/football/playoff_rankings", "currentStandings", { query: ["season", "mode", "metric", "twv_weight"] }),
  get("compositeRatings", "football", ["football/composite_ratings"], "/football/composite_ratings", "currentStandings"),
  get("compositeRatingsDates", "football", ["football/composite_ratings/dates"], "/football/composite_ratings/dates", "currentStandings"),
  get("compositeRatingsHistory", "football", ["football/composite_ratings/history"], "/football/composite_ratings/history", "historical", { query: ["season", "date"] }),
  get("compositeRatingsTimeline", "football", ["football/composite_ratings/timeline"], "/football/composite_ratings/timeline", "history", { query: ["teams"] }),
  get("futureGames", "football", ["football/future_games"], "/football/future_games", "live"),
  get("allFutureGames", "football", ["football/all_future_games"], "/football/all_future_games", "live"),
  get("seasonHighlights", "football", ["football/season_highlights"], "/football/season_highlights", "currentStandings"),
  get("whatIfAnalysis", "football", ["football/whatif/analysis"], "/football/whatif/analysis", "live", { query: ["days"] }),
  get("compareAnalysis", "football", ["football/compare/analysis"], "/football/compare/analysis", "live", { query: ["days"] }),
  get("bowlPicks", "football", ["football/bowl-picks"], "/football/bowl-picks", "live"),
  get("bowlScoreboard", "football", ["football/bowl-scoreboard"], "/football/bowl-scoreboard", "live"),
  // /football/inputbowlpicks/<person>: that person's saved picks.
  get("bowlPicksProbabilities", "football", ["football/bowl-picks/probabilities"], "/football/bowl-picks/probabilities", "currentStandings"),
  // /football/26-27bowlpickresults/: everyone's saved picks and the
  // finished postseason games.
  get("bowlPicksResults", "football", ["football/bowl-picks/results"], "/football/bowl-picks/results", "live"),
  // The results page's Trash Talk Board, newest first (uncached: a post
  // must show at once).
  get("bowlPicksTrashTalk", "football", ["football/bowl-picks/trash-talk"], "/football/bowl-picks/trash-talk", "uncached"),
  get("bowlPicksEntry", "football", ["football/bowl-picks/entry/:person"], "/football/bowl-picks/entry/:person", "uncached", { params: { person: "segment" }, query: [] }),
  // /football/cfpseeding ballot: the entries and title-game odds, and every
  // visitor's latest ballot combined.
  get("cfpSeeding", "football", ["football/cfp_seeding"], "/football/cfp_seeding", "live"),
  get("cfpSeedingCrowd", "football", ["football/cfp_seeding/crowd"], "/football/cfp_seeding/crowd", "live"),
  // /football/cfpseedstats: submission counts, timing and choices.
  get("cfpSeedingStats", "football", ["football/cfp_seeding/stats"], "/football/cfp_seeding/stats", "uncached", { query: ["days"] }),
  // /football/cfpseedingsurvey: the yes / no questions, and how everyone
  // answered (uncached: a visitor's own answers must show at once).
  get("cfpSeedingSurvey", "football", ["football/cfp_seeding/survey"], "/football/cfp_seeding/survey", "live"),
  get("cfpSeedingSurveyResults", "football", ["football/cfp_seeding/survey/results"], "/football/cfp_seeding/survey/results", "uncached"),

  post("whatIf", "football", "football/whatif", 120 * S),
  post("gameImpacts", "football", "football/whatif/game-impacts", 240 * S),
  post("cfpSeedingSubmit", "football", "football/cfp_seeding/submit", 30 * S),
  post("bowlPicksSubmit", "football", "football/bowl-picks/submit", 30 * S),
  post("bowlPicksTrashTalkPost", "football", "football/bowl-picks/trash-talk/post", 15 * S),
  post("cfpSeedingSurveyVote", "football", "football/cfp_seeding/survey/vote", 15 * S),
] as const satisfies readonly Endpoint[];

/** Every endpoint key, e.g. "football.standings". */
export type EndpointKey = (typeof ENDPOINTS)[number]["key"];

// --- Matching ---------------------------------------------------------------

export type EndpointMatch =
  | { kind: "ok"; endpoint: Endpoint; params: Record<string, string> }
  /** The path is registered, but a parameter breaks its rule. */
  | { kind: "invalidParam"; endpoint: Endpoint; param: string }
  /** The path is registered for other methods only. */
  | { kind: "methodNotAllowed"; allowed: HttpMethod[] }
  | { kind: "notFound" };

function matchPattern(
  pattern: string,
  segments: readonly string[],
): Record<string, string> | null {
  const parts = pattern.split("/");
  if (parts.length !== segments.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].startsWith(":")) params[parts[i].slice(1)] = segments[i];
    else if (parts[i] !== segments[i]) return null;
  }
  return params;
}

/**
 * Finds the endpoint for a proxy request. `segments` are the URL-decoded path
 * segments after /api/proxy/ (the route's `slug`).
 */
export function matchEndpoint(
  method: string,
  segments: readonly string[],
): EndpointMatch {
  const allowed = new Set<HttpMethod>();
  for (const endpoint of ENDPOINTS) {
    for (const pattern of endpoint.proxyPaths) {
      const params = matchPattern(pattern, segments);
      if (!params) continue;
      if (endpoint.method !== method) {
        allowed.add(endpoint.method);
        continue;
      }
      for (const [name, value] of Object.entries(params)) {
        if (!isValidParam(endpoint.params[name], value)) {
          return { kind: "invalidParam", endpoint, param: name };
        }
      }
      return { kind: "ok", endpoint, params };
    }
  }
  return allowed.size > 0
    ? { kind: "methodNotAllowed", allowed: [...allowed] }
    : { kind: "notFound" };
}

/** The backend path for validated params, each segment URL-encoded. */
export function buildBackendPath(
  endpoint: Endpoint,
  params: Readonly<Record<string, string>>,
): string {
  return endpoint.backendPath.replace(/:(\w+)/g, (_, name: string) => {
    const value = params[name];
    const formatted =
      endpoint.params[name] === "conference" ? value.replace(/\s+/g, "_") : value;
    return encodeURIComponent(formatted);
  });
}

export type QueryCheck =
  | { ok: true; query: URLSearchParams }
  | { ok: false; param: string };

/** Keeps the endpoint's allowed query parameters; rejects any other one and
 *  malformed values. Empty values are dropped, as before. */
export function checkQuery(
  endpoint: Endpoint,
  searchParams: URLSearchParams,
): QueryCheck {
  const query = new URLSearchParams();
  for (const [name, value] of searchParams) {
    const allowed = (endpoint.allowedQuery as readonly string[]).includes(name);
    if (!allowed) return { ok: false, param: name };
    if (value === "") continue;
    if (!isValidQueryValue(name as QueryParam, value) || query.has(name)) {
      return { ok: false, param: name };
    }
    query.set(name, value);
  }
  return { ok: true, query };
}
