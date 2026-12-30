import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { RETRY_IF_FASTER_THAN_MS, whatIfFetch } from "@/lib/whatif-request";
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
  if (!res.ok) {
    throw Object.assign(new Error(`Impact fetch failed: ${res.status}`), {
      status: res.status,
      elapsedMs: Date.now() - startedAt,
    });
  }
  return res.json();
};

/** One more try for a request that got no answer at all. Dec 11: a visitor
 *  who switched away mid-request (mobile browsers drop the connection) came
 *  back to an error. React Query holds the retry until the tab is visible
 *  and the device online again, and the answer is usually precomputed.
 *
 *  Two more tries for a quick 503, the calculator's "busy": it was turned
 *  away before running anything (Dec 23: visitors opening previews right
 *  after new data came in). One that waited in line first isn't retried,
 *  nor is any other server error: those ran simulations. */
export function retryNextGameImpact(failureCount: number, error: Error | null): boolean {
  const { network, status, elapsedMs } = (error ?? {}) as { network?: boolean; status?: number; elapsedMs?: number };
  if (network) return failureCount < 1;
  return status === 503 && failureCount < 2 && (elapsedMs ?? Infinity) < RETRY_IF_FASTER_THAN_MS;
}

/** 5 s, then 15 s: a calculation takes several seconds, so an immediate
 *  retry finds the calculator just as busy. Up to a third longer at random,
 *  so visitors turned away together don't all come back together. */
export function nextGameImpactRetryDelay(attempt: number): number {
  return (attempt === 0 ? 5_000 : 15_000) * (1 + Math.random() / 3);
}

/** While the backend is still working through the night's new results, a
 *  preview is told "preparing" instead of waiting for a live calculation;
 *  ask again this often until the numbers are there. React Query pauses it
 *  while the tab is hidden. */
export const PREPARING_RECHECK_MS = 60_000;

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
    retryDelay: nextGameImpactRetryDelay,
    refetchInterval: (query) => (query.state.data?.preparing ? PREPARING_RECHECK_MS : false),
    ...queryCachePolicy("scenario"),
  });
