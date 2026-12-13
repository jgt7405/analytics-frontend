// A game's written prediction (src/app/basketball/game-preview/page.tsx
// renders it on the server for the ?game= the page opened with; the preview
// renders it in the browser for a game picked from the dropdown).

import Link from "next/link";
import type { ReactNode } from "react";
import { teamPagePath } from "@/lib/display-names";
import {
  GAME_PREVIEW_PATH,
  chanceWithArticle,
  favoriteMargin,
  gameDate,
  gameFavorite,
  gameSite,
  matchupName,
} from "@/lib/game-preview-seo";
import type { UpcomingGame } from "@/types/gamePreview";

export const SUMMARY_SECTION_CLASS =
  "mt-8 max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300";

const linkClass = "underline";

/**
 * Which text goes under the preview: "server" (the page's own text, about
 * the game it opened with, or the upcoming-games list when it opened with
 * none), "picked" (a written prediction for a game picked from the
 * dropdown) or null (a picked non-D1 game: no team page to link).
 */
export function summaryToShow(
  selectedGame: UpcomingGame | null,
  initialGame: UpcomingGame | null,
): "server" | "picked" | null {
  if (!selectedGame || selectedGame.game_id === initialGame?.game_id) return "server";
  return selectedGame.home_team_conference && selectedGame.away_team_conference
    ? "picked"
    : null;
}

/** The written prediction for one game, under the interactive preview. */
export default function GameSummary({
  game,
  outlook,
}: {
  game: UpcomingGame;
  /** Each team's numbers (src/components/seo/GameOutlook.tsx), on the
   *  server's text only; it goes before the links. */
  outlook?: ReactNode;
}) {
  const date = gameDate(game.date_sort);
  const favorite = gameFavorite(game);
  const margin = favoriteMargin(game);
  return (
    <>
      <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
        {matchupName(game)} prediction
      </h2>
      <p className="mb-2">
        {favorite ? (
          <>
            {favorite.team} is favored{margin ? ` by ${margin} ${margin === 1 ? "point" : "points"}` : ""}, with{" "}
            {chanceWithArticle(favorite.pct)} chance to beat {favorite.opponent}
          </>
        ) : (
          <>
            {matchupName(game)} is rated a toss-up
          </>
        )}
        {" "}{gameSite(game)}
        {date && <> on {date.long}</>}
        {game.is_conference_game ? ", in a conference game" : ""}. Win
        probabilities{margin ? " and the projected margin" : ""} come from a
        composite of college basketball ratings.
      </p>
      <p className="mb-2">
        The preview above compares the two teams&apos; ratings, records and
        projected conference finish, shows how a win or a loss moves each
        team&apos;s conference and NCAA tournament chances, and lays out both
        schedules.
      </p>
      {outlook}
      <p>
        Team pages:{" "}
        <Link href={teamPagePath("basketball", game.away_team)} className={linkClass}>
          {game.away_team} basketball
        </Link>{" "}
        and{" "}
        <Link href={teamPagePath("basketball", game.home_team)} className={linkClass}>
          {game.home_team} basketball
        </Link>
        .{" "}
        {/* scroll={false}: the preview content scrolls to the top itself when
            the game changes (GamePreviewPageContent). */}
        <Link href={GAME_PREVIEW_PATH} scroll={false} className={linkClass}>
          All upcoming game previews
        </Link>
      </p>
    </>
  );
}

