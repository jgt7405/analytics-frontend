// Hooks used by the game preview: screen size, and the selected game kept in
// the URL (?game=) so a preview can be shared.

import { useResponsive } from "@/hooks/useResponsive";
import { logger } from "@/lib/logger";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** More URL writes than this within WRITE_WINDOW_MS means the selection and
 *  the URL are correcting each other; the hook stops writing. Picking games
 *  by hand never comes close. */
export const MAX_URL_WRITES = 20;
const WRITE_WINDOW_MS = 5_000;

/** Phone layout at 768 px and below (useResponsive's isMobile is < 768);
 *  false until hydrated, as before. */
export function useIsMobile() {
  const { width, isHydrated } = useResponsive();
  return isHydrated && width <= 768;
}

/**
 * Keeps the selected game in `?game=`. Once the games have loaded, the game
 * named in the URL (if any) is selected, and again whenever `?game=` changes
 * from outside: a link to another game on this page is a client-side
 * navigation that keeps this component mounted, so reading the URL only
 * once ignored it (and the write-back below then deleted the new `?game=`).
 * A change this hook made itself names the selected game, so it is a no-op,
 * which still lets the user clear the dropdown. The selection is written back
 * to the URL only after the first restore, so `?game=` isn't removed first.
 * `setSelectedGame` must set state of the component calling this hook.
 */
export function useGameInUrl<T extends { game_id: string }>(
  games: T[],
  selectedGame: T | null,
  setSelectedGame: (game: T | null) => void,
) {
  const searchParams = useSearchParams();
  const gameParam = searchParams.get("game");
  // The `?game=` last applied; undefined until the games first load.
  const [syncedParam, setSyncedParam] = useState<string | null | undefined>(
    undefined,
  );
  const restored = syncedParam !== undefined;

  // Set during render (React's pattern for adjusting state when props
  // change), so the selection and `syncedParam` land together before the
  // write-back below runs.
  if (games.length > 0 && gameParam !== syncedParam) {
    setSyncedParam(gameParam);
    if (gameParam !== (selectedGame?.game_id ?? null)) {
      const match = gameParam
        ? games.find((g) => g.game_id === gameParam)
        : undefined;
      // On the first restore a missing match leaves the selection alone (the
      // write-back then drops the stale `?game=`); later, a link to a game
      // that isn't listed or to the plain page clears the selection.
      if (match) setSelectedGame(match);
      else if (restored) setSelectedGame(null);
    }
  }

  // On Dec 19 a Safari visitor's preview wrote the URL over 100 times in 10
  // seconds (Safari then throws a SecurityError, which in an effect takes the
  // page down) while the selection flipped between two games, refetching
  // both games' data each time. Two guards: the write is skipped when the
  // address bar already says it (searchParams is router state, updated in a
  // transition, so it can lag the address bar right after a write), and a
  // burst of writes stops them.
  const writes = useRef<number[]>([]);
  const stopped = useRef(false);
  useEffect(() => {
    if (!restored || stopped.current) return;
    const params = new URLSearchParams(searchParams.toString());
    if (selectedGame) {
      params.set("game", selectedGame.game_id);
    } else {
      params.delete("game");
    }
    if (params.toString() === searchParams.toString()) return;
    const search = params.toString() ? `?${params.toString()}` : "";
    if (search === window.location.search) return;
    const now = Date.now();
    writes.current = [...writes.current.filter((t) => now - t < WRITE_WINDOW_MS), now];
    if (writes.current.length > MAX_URL_WRITES) {
      stopped.current = true;
      logger.warn("Game preview stopped updating ?game=: URL writes looped", {
        game: selectedGame?.game_id ?? null,
      });
      return;
    }
    try {
      window.history.replaceState({}, "", `${window.location.pathname}${search}`);
    } catch (err) {
      // Safari's limit (SecurityError): keep the page, stop writing.
      stopped.current = true;
      logger.warn("Game preview couldn't update ?game=", { error: String(err) });
    }
  }, [restored, selectedGame, searchParams]);
}
