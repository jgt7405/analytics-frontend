import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { BOWL_PICKS_TOTAL_POINTS, buildBowlPicksSheet, type BowlPicksResults } from "@/lib/bowl-picks-results";
import type { BowlWinProbability } from "@/lib/bowl-picks-probability";
import { liveWinChances, type BowlWinChances } from "@/lib/bowl-picks-projection";
import type { FootballCFPApiResponse } from "@/types/football";
import { useMemo } from "react";

// One row of the bowl picks sheet: fixed game columns plus one
// "<Person> Winner" / "<Person> Points" pair per participant.
export interface BowlGameData {
  "#": string;
  "Bowl Name": string;
  "Team 1": string;
  "Team 2": string;
  Winner: string;
  Date: string;
  Time: string;
  "TV Station": string;
  [key: string]: string;
}

export interface BowlPicksResponse {
  games: BowlGameData[];
}

const fetchBowlPicks = async (): Promise<BowlPicksResponse> => {
  const response = await fetch(apiUrl("football.bowlPicks"));
  if (!response.ok) throw new Error(`Failed to fetch bowl picks: ${response.status}`);
  return response.json();
};

const fetchBowlPicksResults = async (): Promise<BowlPicksResponse> => {
  const response = await fetch(apiUrl("football.bowlPicksResults"));
  if (!response.ok) throw new Error(`Failed to fetch bowl picks results: ${response.status}`);
  return { games: buildBowlPicksSheet((await response.json()) as BowlPicksResults) };
};

/** Bowl picks and results. Shared by the table, scoreboard and projection
 *  chart on /football/bowlpicks, so the page makes one request. */
export const useFootballBowlPicks = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.football.bowlPicks(),
    queryFn: fetchBowlPicks,
    enabled,
    ...queryCachePolicy("live"),
  });

/** This season's entry sheets and results, as the same sheet
 *  (/football/26-27bowlpickresults/). */
export const useFootballBowlPicksResults = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.football.bowlPicksResults(),
    queryFn: fetchBowlPicksResults,
    enabled,
    ...queryCachePolicy("live"),
  });

/**
 * The sheet a results component shows: last season's spreadsheet
 * (/football/bowlpicks/, the default) or, with `entries`, this season's
 * entry sheets. Only the chosen one is fetched. `totalPointsAtStart` is the
 * points one full sheet carries (last season's was 1,140).
 */
export function useBowlPicksSheet(entries = false) {
  const spreadsheet = useFootballBowlPicks(!entries);
  const results = useFootballBowlPicksResults(entries);
  const query = entries ? results : spreadsheet;
  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    totalPointsAtStart: entries ? BOWL_PICKS_TOTAL_POINTS : 1140,
  };
}

const fetchBowlWinProbabilities = async (): Promise<BowlWinProbability[]> => {
  const response = await fetch(apiUrl("football.bowlPicksProbabilities"));
  if (!response.ok) throw new Error(`Failed to fetch bowl win probabilities: ${response.status}`);
  const data = (await response.json()) as { probabilities?: BowlWinProbability[] };
  return (data.probabilities ?? []).filter((p) => typeof p.probability === "number" && Boolean(p.team) && Boolean(p.opponent));
};

/** Today's JThom win chances for every bowl pick: each set matchup's
 *  probability and the CFP page's round-by-round odds. Undefined until both
 *  have loaded (or when either fails). */
export function useBowlLiveWinChances(enabled = true): BowlWinChances | undefined {
  const probabilities = useQuery({
    queryKey: queryKeys.football.bowlPicksProbabilities(),
    queryFn: fetchBowlWinProbabilities,
    enabled,
    ...queryCachePolicy("currentStandings"),
  });
  // Fetched here rather than through useFootballCFP, whose API client
  // added ~10 kB to the bowl picks pages; same key, same response.
  const cfp = useQuery({
    queryKey: queryKeys.football.cfp("All Teams", undefined),
    queryFn: async (): Promise<FootballCFPApiResponse> => {
      const response = await fetch(apiUrl("football.cfp", { conference: "All_Teams" }));
      if (!response.ok) throw new Error(`Failed to fetch CFP odds: ${response.status}`);
      return response.json();
    },
    enabled,
    ...queryCachePolicy("currentStandings"),
  });
  return useMemo(
    () => (probabilities.data && cfp.data?.data ? liveWinChances(probabilities.data, cfp.data.data) : undefined),
    [probabilities.data, cfp.data],
  );
}
