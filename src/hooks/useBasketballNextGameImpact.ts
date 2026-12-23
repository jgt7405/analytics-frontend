import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { whatIfFetch } from "@/lib/whatif-request";
import type { NextGameImpactData, NextGameMetrics } from "@/types/gamePreview";

export type { NextGameImpactData, NextGameMetrics };

const fetchNextGameImpact = async (
  conference: string,
  teamId: number,
  gameDate: string | undefined,
  signal: AbortSignal,
): Promise<NextGameImpactData> => {
  const startedAt = Date.now();
  const res = await whatIfFetch(
    apiUrl("basketball.nextGameImpact"),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conference, team_id: teamId, ...(gameDate ? { game_date: gameDate } : {}) }),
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
 *  team like one; the previous team's request is cancelled on change.
 *  `gameDate` (YYYY-MM-DD) asks about the team's game that day instead, for
 *  the game preview, whose game may come after another one. */
export const useBasketballNextGameImpact = (
  conference: string | null,
  teamId: number | null,
  gameDate?: string,
) =>
  useQuery({
    queryKey: queryKeys.basketball.nextGameImpact(conference ?? "", teamId ?? 0, gameDate),
    queryFn: ({ signal }) => fetchNextGameImpact(conference!, teamId!, gameDate, signal),
    enabled: !!conference && !!teamId,
    retry: retryNextGameImpact,
    ...queryCachePolicy("scenario"),
  });
