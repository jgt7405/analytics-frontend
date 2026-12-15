import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";
import { PREVIEW_DAYS } from "@/lib/game-preview-seo";

// Fields of /basketball/upcoming_games used for game-preview links. The
// response has many more per game (odds, ratings) for the preview page.
// Asks for the games that have a preview page: each team's next game
// (?next_only=1) plus every game in the next PREVIEW_DAYS days (&days=), the
// same small, cacheable URL the preview page loads (src/services/game-preview.ts).
export interface UpcomingGame {
  game_id: string;
  is_next_game_for_both: boolean;
  home_team: string;
  away_team: string;
  date_sort: string;
  [key: string]: unknown;
}

export interface UpcomingGamesResponse {
  games?: UpcomingGame[];
}

const fetchUpcomingGames = async (): Promise<UpcomingGamesResponse> => {
  const response = await fetch(
    apiUrl("basketball.upcomingGames", {}, { next_only: "1", days: String(PREVIEW_DAYS) }),
  );
  if (!response.ok) throw new Error(`Failed to fetch upcoming games: ${response.status}`);
  return response.json();
};

export const useBasketballUpcomingGames = () =>
  useQuery({
    queryKey: queryKeys.basketball.upcomingGames(),
    queryFn: fetchUpcomingGames,
    ...queryCachePolicy("live"),
  });
