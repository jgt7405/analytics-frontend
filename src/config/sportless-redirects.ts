// Read only by next.config.ts (redirects), so none of it ships to the browser.
import { HOME_SPORT, type Sport } from "./seasons";
import { SPORTS, sportPage } from "./sports";

/**
 * Where a page URL without the sport goes (/ncaa-tourney/ 404'd on
 * 2026-12-01). A page only one sport has (ncaa-tourney, cfp, ...) goes to
 * that sport's page; one both sports have (wins, standings, ...) goes to the
 * home sport's, the sport jthomanalytics.com itself opens on (HOME_SPORT), so
 * it follows when that is switched at the end of a season. `team` is left
 * out: it needs a name after it.
 */
export function sportlessPages(home: Sport = HOME_SPORT): { sport: Sport; slug: string }[] {
  const sports = Object.keys(SPORTS) as Sport[];
  const slugs = [...new Set(sports.flatMap((sport) => SPORTS[sport].pages.map((page) => page.slug)))];
  return slugs
    .filter((slug) => slug !== "team")
    .map((slug) => {
      const owners = sports.filter((sport) => sportPage(sport, slug));
      return { sport: owners.length === 1 ? owners[0] : home, slug };
    });
}
