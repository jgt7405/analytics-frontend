import { useQuery } from "@tanstack/react-query";
import { queryCachePolicy } from "@/lib/cache-policy";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/services/api";

/** Which games and teams visitors open on the game preview page. */
export function useGamePreviewAnalysis(days: string) {
  return useQuery({
    queryKey: queryKeys.basketball.gamePreviewAnalysis(days),
    queryFn: () => api.getGamePreviewAnalysis(days),
    ...queryCachePolicy("live"),
  });
}
