import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { whatIfFetch } from "@/lib/whatif-request";

export interface NextGameMetrics {
  first_seed_pct: number;
  top4_pct: number;
  top8_pct: number;
  avg_seed: number;
  avg_conf_wins: number;
  num_teams: number;
  [key: `seed_${number}_pct`]: number;
  // NCAA tournament projection fields
  tournament_bid_pct?: number;
  average_seed?: number | null;
  ncaa_seed_distribution?: Record<string, number>;
}

export interface NextGameImpactData {
  success: boolean;
  team_id: number;
  team_name: string;
  opponent_id: number;
  opponent_name: string;
  is_home: boolean;
  game: {
    game_id: number;
    date: string;
    home_team: string;
    away_team: string;
    home_team_id: number;
    away_team_id: number;
    home_team_logo: string;
    away_team_logo: string;
    home_probability: number | null;
    away_probability: number | null;
    neutral_site?: boolean;
  } | null;
  current: Record<number, NextGameMetrics>;
  with_win: Record<number, NextGameMetrics>;
  with_loss: Record<number, NextGameMetrics>;
  calculation_time: number;
  error?: string;
}

const fetchNextGameImpact = async (
  conference: string,
  teamId: number,
  signal: AbortSignal,
): Promise<NextGameImpactData> => {
  const startedAt = Date.now();
  const res = await whatIfFetch(
    apiUrl("basketball.nextGameImpact"),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conference, team_id: teamId }),
      signal,
    },
    startedAt,
  );
  // The status goes on the error so the failed-request statistics show it;
  // without one, a server error was counted as "network" or "tab hidden".
  if (!res.ok) throw Object.assign(new Error(`Impact fetch failed: ${res.status}`), { status: res.status });
  return res.json();
};

/** One more try for a request that got no answer at all. Dec 11: a visitor
 *  who switched away mid-request (mobile browsers drop the connection) came
 *  back to an error. React Query holds the retry until the tab is visible
 *  and the device online again, and the answer is usually precomputed. A
 *  server error isn't retried: it runs simulations. */
export function retryNextGameImpact(failureCount: number, error: Error | null): boolean {
  return failureCount < 1 && (error as (Error & { network?: boolean }) | null)?.network === true;
}

/** How a team's seed odds move if it wins or loses its next game. A POST
 *  (it runs simulations), but a pure read, so it is queried and cached per
 *  team like one; the previous team's request is cancelled on change. */
export const useBasketballNextGameImpact = (
  conference: string | null,
  teamId: number | null,
) =>
  useQuery({
    queryKey: queryKeys.basketball.nextGameImpact(conference ?? "", teamId ?? 0),
    queryFn: ({ signal }) => fetchNextGameImpact(conference!, teamId!, signal),
    enabled: !!conference && !!teamId,
    retry: retryNextGameImpact,
    ...queryCachePolicy("scenario"),
  });
