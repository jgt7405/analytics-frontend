// A basketball conference's remaining conference games in sentences, for its
// what-if page (/basketball/whatif/?conf=ACC,
// src/components/seo/ConferenceRemainingGames.tsx). The simulator draws its
// game cards in the browser, so without this the server HTML named no game
// the scenarios are about. Searches it targets: "big 12 tournament
// scenarios", "{team} remaining schedule".

import type { UpcomingGame } from "@/types/gamePreview";
import { easternToday, sitemapPreviewGames } from "@/lib/game-preview-seo";

export interface ConferenceGameLine {
  gameId: string;
  /** "Sat., Jan. 2" */
  dateLabel: string;
  away: string;
  home: string;
  neutral: boolean;
  favorite: string;
  /** The favorite's win chance, 50-100. */
  favoritePct: number;
  /** Played in the next PREVIEW_DAYS days, so its preview page exists and
   *  is listed for search (src/lib/game-preview-seo.ts); further-out games
   *  have no page yet and aren't linked. */
  hasPreview: boolean;
}

export interface ConferenceGameLists {
  /** Conference games left, today on. */
  remaining: number;
  /** The next games, in date order. */
  next: ConferenceGameLine[];
  /** The closest later games (favorite under 60%), closest first. */
  tossUps: ConferenceGameLine[];
}

const MONTHS = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const WEEKDAYS = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."];

/** "Sat., Jan. 2" from "2027-01-02". */
export function shortDateLabel(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${WEEKDAYS[date.getUTCDay()]}, ${MONTHS[month - 1]} ${day}`;
}

const isProb = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function line(game: UpcomingGame, previews: ReadonlySet<string>): ConferenceGameLine | null {
  const home = isProb(game.home_win_prob)
    ? game.home_win_prob
    : isProb(game.away_win_prob)
      ? 1 - game.away_win_prob
      : null;
  if (home === null) return null;
  const homeFavored = home >= 0.5;
  return {
    gameId: game.game_id,
    dateLabel: shortDateLabel(game.date_sort),
    away: game.away_team,
    home: game.home_team,
    neutral: game.location === "Neutral",
    favorite: homeFavored ? game.home_team : game.away_team,
    favoritePct: Math.round(100 * (homeFavored ? home : 1 - home)),
    hasPreview: previews.has(game.game_id),
  };
}

/** The next `nextCount` conference games and up to `tossUpCount` of the
 *  closest games after them. Games without a win probability are counted
 *  but not listed. */
export function conferenceGameLists(
  games: readonly UpcomingGame[] | undefined,
  today: string = easternToday(),
  nextCount = 10,
  tossUpCount = 5,
): ConferenceGameLists {
  const upcoming = (games ?? [])
    .filter((g) => g.is_conference_game && g.date_sort.slice(0, 10) >= today)
    .sort((a, b) => a.date_sort.localeCompare(b.date_sort));
  const previews = new Set(sitemapPreviewGames([...upcoming], today).map((g) => g.game_id));
  const lines = upcoming
    .map((g) => line(g, previews))
    .filter((l): l is ConferenceGameLine => l !== null);
  const next = lines.slice(0, nextCount);
  const tossUps = lines
    .slice(nextCount)
    .filter((l) => l.favoritePct < 60)
    .sort((a, b) => a.favoritePct - b.favoritePct)
    .slice(0, tossUpCount);
  return { remaining: upcoming.length, next, tossUps };
}
