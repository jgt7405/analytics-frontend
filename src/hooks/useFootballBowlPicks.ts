import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { BOWL_PICKS_TOTAL_POINTS, buildBowlPicksSheet, type BowlPicksResults } from "@/lib/bowl-picks-results";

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
