// Search wording for the basketball game preview. Each ?game= URL is its own
// page (own title, description, canonical and heading), the way people search
// for a game: "nevada vs dayton prediction", "winthrop basketball preview".
// Used by the page, its server-rendered summary and the sitemap.

import type { UpcomingGame } from "@/types/gamePreview";

export const GAME_PREVIEW_PATH = "/basketball/game-preview/";

/** Every game in this many days gets a preview page, even one with another
 *  game before it (backend ?days=, at most 14, and the precompute's
 *  BBALL_PREVIEW_DAYS): Google gets two weeks to find and index each page
 *  before the game (7 days from 2026-12-13, 14 since 2026-12-15). */
export const PREVIEW_DAYS = 14;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** URL of one game's preview. */
export function gamePreviewPath(gameId: string): string {
  return `${GAME_PREVIEW_PATH}?game=${encodeURIComponent(gameId)}`;
}

/** Today's date ("2026-11-28") in US Eastern time, the schedule's clock. */
export function easternToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * The games that get their own search page: dated today or later, both teams
 * Division I (a non-D1 opponent has no conference and no team page) and
 * known (bracket placeholders like "Maui Invitational - TBD" are not). The
 * picker still offers every game; the rest just aren't indexed.
 */
export function indexablePreviewGames(
  games: UpcomingGame[] | undefined,
  today: string = easternToday(),
): UpcomingGame[] {
  return (games ?? []).filter(
    (g) =>
      g.date_sort >= today &&
      Boolean(g.home_team_conference) &&
      Boolean(g.away_team_conference) &&
      !/\bTBD\b/.test(`${g.home_team} ${g.away_team}`),
  );
}

/** The indexable previews listed in the sitemap: the next PREVIEW_DAYS
 *  days' games (today through today + PREVIEW_DAYS - 1). It listed only today and tomorrow
 *  from 2026-11-27, when a later game's page could change to another game
 *  before Google crawled it; since 2026-12-13 each game in the week has its
 *  own page from the start, so Google gets the window to find it. A page
 *  crawled after the game is noindexed, which costs nothing. */
export function sitemapPreviewGames(
  games: UpcomingGame[] | undefined,
  today: string = easternToday(),
): UpcomingGame[] {
  const [year, month, day] = today.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1, day + PREVIEW_DAYS)).toISOString().slice(0, 10);
  return indexablePreviewGames(games, today).filter((g) => g.date_sort.slice(0, 10) < end);
}

/** A team's next game with a preview page of its own (indexable), or null:
 *  the team page links to it, so previews are found through the team pages,
 *  not only the sitemap (Search Console, Dec 2026: 45 previews "unknown to
 *  Google"). `games` is the preview's game list (next games plus the
 *  coming week's); the earliest is the team's next game. */
export function teamPreviewGame(
  games: UpcomingGame[] | undefined,
  team: string,
  today: string = easternToday(),
): UpcomingGame | null {
  return (
    indexablePreviewGames(games, today)
      .filter((g) => g.home_team === team || g.away_team === team)
      .sort((a, b) => a.date_sort.localeCompare(b.date_sort))[0] ?? null
  );
}

/** Other previews to link from a game's own: each team's next game after it,
 *  and up to `limit` more games the same day, those involving either team's
 *  conference first. `games` are the indexable ones. */
export function relatedPreviewGames(
  games: UpcomingGame[],
  game: UpcomingGame,
  limit = 8,
): { next: UpcomingGame[]; sameDay: UpcomingGame[] } {
  const later = games.filter((g) => g.date_sort > game.date_sort);
  const next = [game.away_team, game.home_team].flatMap((team) => teamPreviewGame(later, team, game.date_sort) ?? []);
  const conferences = new Set([game.away_team_conference, game.home_team_conference]);
  const related = (g: UpcomingGame) =>
    Number(conferences.has(g.away_team_conference) || conferences.has(g.home_team_conference));
  const sameDay = games
    .filter((g) => g.date_sort === game.date_sort && g.game_id !== game.game_id)
    .sort((a, b) => related(b) - related(a))
    .slice(0, limit);
  // The teams' next game can be a rematch: listed once.
  return { next: next.filter((g, i) => next.indexOf(g) === i), sameDay };
}

/** The game's date as the win/loss impact asks for it (YYYY-MM-DD), or
 *  undefined for an undated game (the impact then uses the next game). */
export function gamePreviewImpactDate(game: UpcomingGame): string | undefined {
  return /^\d{4}-\d{2}-\d{2}/.test(game.date_sort) ? game.date_sort.slice(0, 10) : undefined;
}

/** A chance to win as shown: whole percents, but never "100%" or "0%". */
export function chanceLabel(pct: number): string {
  if (pct >= 100) return ">99%";
  if (pct <= 0) return "<1%";
  return `${pct}%`;
}

/** "a 72%" or "an 88%": the article a chance reads with aloud. */
export function chanceWithArticle(pct: number): string {
  const label = chanceLabel(pct);
  return /^(8|11%|18%)/.test(label) ? `an ${label}` : `a ${label}`;
}

/** The game a ?game= value names, or null. */
export function findPreviewGame(
  games: UpcomingGame[] | undefined,
  raw: string | string[] | null | undefined,
): UpcomingGame | null {
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (!id || !games) return null;
  return games.find((g) => g.game_id === id) ?? null;
}

/** "2026-11-28" -> short "Nov 28", long "Saturday, November 28, 2026".
 *  Parsed by hand (UTC) so the server's time zone can't shift the day. */
export function gameDate(dateSort: string): { short: string; long: string } | null {
  const match = dateSort.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  const monthName = MONTHS[month - 1];
  return {
    short: `${monthName.slice(0, 3)} ${day}`,
    long: `${weekday}, ${monthName} ${day}, ${year}`,
  };
}

/** "Nevada vs Dayton" */
export function matchupName(game: UpcomingGame): string {
  return `${game.away_team} vs ${game.home_team}`;
}

/** Favorite and their chance to win (whole percent), or null without
 *  probabilities. An exact 50-50 game has no favorite. */
export function gameFavorite(
  game: UpcomingGame,
): { team: string; opponent: string; pct: number; opponentPct: number } | null {
  const home = game.home_win_prob;
  const away = game.away_win_prob;
  if (home == null || away == null) return null;
  const homePct = Math.round(home * 100);
  const awayPct = Math.round(away * 100);
  if (homePct === awayPct) return null;
  return homePct > awayPct
    ? { team: game.home_team, opponent: game.away_team, pct: homePct, opponentPct: awayPct }
    : { team: game.away_team, opponent: game.home_team, pct: awayPct, opponentPct: homePct };
}

/** The favorite's projected margin in whole points (at least 1), or null:
 *  no margin from the backend, or a margin that disagrees with the win
 *  probabilities' favorite (a near toss-up the two round differently). */
export function favoriteMargin(game: UpcomingGame): number | null {
  const favorite = gameFavorite(game);
  const margin = game.home_projected_margin;
  if (!favorite || margin == null || margin === 0) return null;
  const favoriteIsHome = favorite.team === game.home_team;
  if (favoriteIsHome !== margin > 0) return null;
  return Math.max(1, Math.round(Math.abs(margin)));
}

/** "at Dayton" or "on a neutral court". */
export function gameSite(game: UpcomingGame): string {
  return game.location === "Neutral" ? "on a neutral court" : `at ${game.home_team}`;
}

/** Page title (the site name is appended by the root template), with the
 *  pick the way search results show it: "Nevada vs Dayton Prediction:
 *  Dayton by 6, 64% to Win (Nov 28)". A toss-up keeps "& Preview". */
export function gamePreviewTitle(game: UpcomingGame): string {
  const date = gameDate(game.date_sort);
  const favorite = gameFavorite(game);
  const margin = favoriteMargin(game);
  const pick = favorite
    ? `: ${favorite.team}${margin ? ` by ${margin},` : ""} ${chanceLabel(favorite.pct)} to Win`
    : " & Preview";
  return `${matchupName(game)} Prediction${pick}${date ? ` (${date.short})` : ""}`;
}

/** Short enough (about 160 characters) that search results show most of it. */
export function gamePreviewDescription(game: UpcomingGame): string {
  const date = gameDate(game.date_sort);
  const favorite = gameFavorite(game);
  const margin = favoriteMargin(game);
  const pick = favorite
    ? margin
      ? ` ${favorite.team} is projected to win by ${margin}, with ${chanceWithArticle(favorite.pct)} chance to win.`
      : ` ${favorite.team} has ${chanceWithArticle(favorite.pct)} chance to win.`
    : "";
  return `${matchupName(game)} prediction${date ? ` (${date.short})` : ""}:${pick} Ratings, NCAA tournament impact and schedules.`;
}
