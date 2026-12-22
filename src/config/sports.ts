// The pages each sport has. Navigation, the sitemap and page metadata read
// this list, so a page added here appears in all of them. Which pages have an
// archive version and which are indexed: docs/decisions/url-policy.md.
//
// Safe to import from client components and server code.

import type { Sport } from "./seasons";

export interface SportPage {
  /** Path segment: /<sport>/<slug>/. */
  slug: string;
  /** Page title and meta description (src/app/metadata.ts adds the season
   *  on archive pages). Team pages build theirs from the team name. */
  title?: string;
  description?: string;
  /** Tab label in the navigation; pages without one aren't in the nav. */
  navLabel?: string;
  /** Tooltip / accessible description of the nav tab. */
  navDescription?: string;
  /** Also exists for archived seasons at /<sport>/<season>/<slug>/. */
  archive: boolean;
  /** Indexed by search engines. Unindexed pages set `robots: noindex`. */
  indexed: boolean;
  /** Sitemap entry for the seasonless URL; omitted pages aren't listed. */
  sitemap?: { changeFrequency: "daily" | "weekly"; priority: number };
}

export interface SportConfig {
  id: Sport;
  label: string;
  /** Pages in navigation order, then pages that aren't in the nav. */
  pages: readonly SportPage[];
}

const daily = (priority: number) => ({ changeFrequency: "daily", priority }) as const;
const weekly = (priority: number) => ({ changeFrequency: "weekly", priority }) as const;

export const SPORTS: Record<Sport, SportConfig> = {
  basketball: {
    id: "basketball",
    label: "Basketball",
    pages: [
      {
        slug: "home",
        title: "NCAA Tournament Projections & Bracketology",
        description:
          "Bracketology from 1,000 simulated seasons: the projected NCAA tournament field, seed lines, last teams in, auto bids and multi-bid conferences, updated daily.",
        navLabel: "Home",
        navDescription: "Basketball home",
        archive: true,
        indexed: true,
        sitemap: weekly(0.7),
      },
      {
        slug: "wins",
        title: "College Basketball Projected Wins & Win Totals by Conference",
        description:
          "Projected conference and overall wins for every Division I college basketball team, with the full range of win totals from 1,000 simulated seasons. Updated daily.",
        navLabel: "Wins",
        navDescription: "Conference wins distribution",
        archive: true,
        indexed: true,
        sitemap: daily(0.95),
      },
      {
        slug: "standings",
        title: "College Basketball Conference Standings Projections",
        description:
          "Projected final standings for every Division I basketball conference: each team's chance of finishing in every spot, ties broken by the conference's tiebreakers, from 1,000 simulated seasons.",
        navLabel: "Standings",
        navDescription: "Projected standings",
        archive: true,
        indexed: true,
        sitemap: daily(0.95),
      },
      {
        slug: "cwv",
        title: "Basketball Conference Win Value",
        description:
          "Analyze conference win value and strength of schedule for NCAA Division I conferences.",
        navLabel: "CWV",
        navDescription: "Conference win value analysis",
        archive: true,
        indexed: true,
        sitemap: daily(0.75),
      },
      {
        slug: "schedule",
        title: "College Basketball Schedule Difficulty & Strength of Schedule",
        description:
          "How hard each college basketball team's schedule is, conference by conference, using game-by-game win probabilities from composite ratings. Updated daily.",
        navLabel: "Schedule",
        navDescription: "Team schedules and results",
        archive: true,
        indexed: true,
        sitemap: daily(0.85),
      },
      {
        slug: "twv",
        title: "College Basketball True Win Value (TWV)",
        description:
          "True Win Value compares each college basketball team's actual wins to the wins expected from the 50th-rated team playing the same schedule.",
        navLabel: "TWV",
        navDescription: "True win value analysis",
        archive: true,
        indexed: true,
        sitemap: weekly(0.65),
      },
      {
        slug: "conf-tourney",
        title: "Conference Tournament Odds & Projections",
        description:
          "College basketball conference tournament odds for all Division I conferences: each team's chances to win its conference tournament and the automatic NCAA bid.",
        navLabel: "Conf Tourney",
        navDescription: "Conference tournament projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.8),
      },
      {
        slug: "seed",
        title: "NCAA Tournament Seed Projections: Seed Lines, Ceiling & Floor",
        description:
          "Each team's chance of landing on every NCAA tournament seed line, its best- and worst-case seed, and the wins it needs for each seed, from 1,000 simulated seasons.",
        navLabel: "Seed",
        navDescription: "NCAA tournament seed projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.85),
      },
      {
        slug: "ncaa-tourney",
        title: "NCAA Tournament Odds by Round",
        description:
          "March Madness odds for every team: chances to make the NCAA tournament and reach each round, from 1,000 simulated seasons with composite ratings. Updated daily.",
        navLabel: "NCAA Tourney",
        navDescription: "NCAA tournament round projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.9),
      },
      {
        slug: "conf-data",
        title: "NCAA Tournament Bids by Conference: Projected Multi-Bid Leagues",
        description:
          "How many NCAA tournament bids each Division I conference is projected to get, conference strength compared, and how each league fares against non-conference opponents.",
        navLabel: "Conf Data",
        navDescription: "Conference bid projections",
        archive: true,
        indexed: true,
        sitemap: weekly(0.7),
      },
      {
        slug: "teams",
        title: "College Basketball Teams: Every Division I Team by Conference",
        description:
          "All Division I college basketball teams by conference, each with projected wins, conference standing, NCAA tournament odds, schedule and ratings.",
        navLabel: "Teams",
        navDescription: "Teams directory",
        archive: true,
        indexed: true,
        sitemap: weekly(0.8),
      },
      {
        slug: "compare",
        title: "Compare College Basketball Teams & Schedules Side by Side",
        description:
          "Compare any Division I college basketball teams' schedules side by side: opponents, game-by-game win probabilities and schedule difficulty.",
        navLabel: "Compare",
        navDescription: "Compare teams side by side",
        archive: true,
        indexed: true,
        sitemap: weekly(0.75),
      },
      {
        slug: "whatif",
        title: "College Basketball What-If Simulator | Standings & NCAA Odds",
        description:
          "Pick winners of upcoming college basketball games and see how conference standings, conference tournament seeds and NCAA tournament chances change.",
        navLabel: "What If",
        navDescription: "What If Conference Scenarios",
        archive: false,
        indexed: true,
        sitemap: weekly(0.75),
      },
      {
        slug: "whatifanalysis",
        title: "Basketball What-If Scenario Analytics",
        description:
          "Analyze usage patterns for submitted college basketball what-if scenarios, including timing, conferences, and selected teams.",
        archive: false,
        indexed: false,
      },
      {
        slug: "compareanalysis",
        title: "Basketball Compare Schedules Analytics",
        description:
          "Which college basketball teams visitors select on the Compare Schedules page and which teams they compare with each other.",
        archive: false,
        indexed: false,
      },
      {
        slug: "gamepreviewanalysis",
        title: "Basketball Game Preview Analytics",
        description: "Which college basketball games and teams visitors open on the Game Preview page.",
        archive: false,
        indexed: false,
      },
      {
        slug: "season-info",
        title: "College Basketball Biggest Upsets, Best Wins & Worst Losses",
        description:
          "The biggest upsets, best wins, and worst losses of the college basketball season.",
        navLabel: "Season Info",
        navDescription: "Biggest upsets, best wins, and worst losses this season",
        archive: false,
        indexed: true,
        sitemap: daily(0.6),
      },
      {
        slug: "game-preview",
        title: "College Basketball Game Previews",
        description:
          "Preview upcoming college basketball games with win probabilities, team ratings and schedule analysis.",
        archive: false,
        indexed: true,
        sitemap: weekly(0.65),
      },
      {
        slug: "composite-ratings",
        title: "Composite Basketball Ratings",
        description:
          "The composite college basketball rating behind every projection on this site, combining KenPom, Torvik and EvanMiya on a single scale.",
        archive: false,
        // The owner's working page, not for search (Dec 2026).
        indexed: false,
      },
      { slug: "team", archive: true, indexed: true }, // team/<name>/; sitemap entries come from the backend's team list
      {
        slug: "chart",
        title: "Custom College Basketball Scatterplot",
        description: "Build a custom scatterplot from college basketball team data.",
        archive: false,
        indexed: false,
      },
    ],
  },
  football: {
    id: "football",
    label: "Football",
    pages: [
      {
        slug: "home",
        title: "CFP Projections: Projected Playoff Field & Bracket",
        description:
          "Latest College Football Playoff projections from 1,000 simulated seasons: the projected 12-team field, seeding and bids by conference, updated daily.",
        navLabel: "Home",
        navDescription: "College Football Playoff projections",
        archive: false,
        indexed: true,
        sitemap: weekly(0.7),
      },
      {
        slug: "wins",
        title: "College Football Win Projections",
        description:
          "Track projected wins for FBS teams with advanced analytics and probability calculations from multiple rating models.",
        navLabel: "Wins",
        navDescription: "Conference wins distribution",
        archive: true,
        indexed: true,
        sitemap: daily(0.95),
      },
      {
        slug: "standings",
        title: "College Football Conference Standings",
        description:
          "Projected conference standings from simulations using multiple rating models. View standings with ties and championship seeding.",
        navLabel: "Standings",
        navDescription: "Projected standings",
        archive: true,
        indexed: true,
        sitemap: daily(0.95),
      },
      {
        slug: "cwv",
        title: "College Football Conference Win Value",
        description:
          "Analyze conference win value and strength of schedule metrics for all FBS conferences.",
        navLabel: "CWV",
        navDescription: "Conference win value analysis",
        archive: true,
        indexed: true,
        sitemap: daily(0.75),
      },
      {
        slug: "schedule",
        title: "College Football Schedule & Scores",
        description:
          "View FBS football schedule, scores, and upcoming games with advanced analytics.",
        navLabel: "Schedule",
        navDescription: "Team schedules and results",
        archive: true,
        indexed: true,
        sitemap: daily(0.85),
      },
      {
        slug: "twv",
        title: "College Football True Win Value (TWV)",
        description:
          "True Win Value compares each college football team's actual wins to the wins expected from the 12th-rated team playing the same schedule.",
        navLabel: "TWV",
        navDescription: "True win value analysis",
        archive: true,
        indexed: true,
        sitemap: weekly(0.65),
      },
      {
        slug: "conf-champ",
        title: "Conference Championship Game Odds & Projections",
        description:
          "Each college football team's chance of playing in and winning its conference championship game, for every FBS conference, from 1,000 simulated seasons. Updated daily.",
        navLabel: "Conf Champ",
        navDescription: "Conference championship projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.8),
      },
      {
        slug: "whatif",
        // "CFP simulator" leads: it is the top query (rank ~3). "Predictor" is
        // the most-searched word the title lacked (GSC, Nov 2026).
        title: "CFP Simulator & Predictor | Conference Championship Calculator",
        description:
          "Free College Football Playoff simulator and predictor: pick game winners and see how every team's CFP odds, conference championship chances and tiebreakers change. SEC, Big Ten, Big 12, ACC and more.",
        navLabel: "What If",
        navDescription: "What If Conference Championship Scenarios",
        archive: false,
        indexed: true,
        sitemap: weekly(0.75),
      },
      {
        slug: "cfpseeding",
        title: "CFP Seeding Ballot | Rank the Conference Championship Results",
        description:
          "Rank how the CFP committee should treat each conference championship winner and loser, then see the chance each team lands at every College Football Playoff seed.",
        archive: false,
        indexed: true,
        sitemap: daily(0.7),
      },
      {
        slug: "cfpseedingsurvey",
        title: "CFP Seeding Survey | Where Should Each Title-Game Result Rank?",
        description:
          "Yes or no, one question at a time: should each conference championship winner be ranked ahead of, and each loser behind, the teams around them? Then see how everyone voted.",
        archive: false,
        indexed: false,
      },
      {
        slug: "cfpseedstats",
        title: "CFP Seeding Ballot Analytics",
        description: "How often CFP seeding ballots are submitted, when, and what people chose.",
        archive: false,
        indexed: false,
      },
      {
        slug: "whatifanalysis",
        title: "Football What-If Scenario Analytics",
        description:
          "Analyze usage patterns for submitted college football what-if scenarios, including timing, conferences, and selected teams.",
        archive: false,
        indexed: false,
      },
      {
        slug: "compareanalysis",
        title: "Football Compare Schedules Analytics",
        description:
          "Which college football teams visitors select on the Compare Schedules page and which teams they compare with each other.",
        archive: false,
        indexed: false,
      },
      {
        slug: "seed",
        title: "CFP Seed Projections: Every Team's Playoff Seed Odds",
        description:
          "Each college football team's chance of landing on every College Football Playoff seed, as an automatic qualifier or at-large, from 1,000 simulated seasons. Updated daily.",
        navLabel: "Seed",
        navDescription: "CFP seed projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.85),
      },
      {
        slug: "cfp",
        // Bracket and title odds in the title: after selection Sunday searches
        // turn from "playoff predictor" to "cfp bracket odds" and "national
        // championship odds"; the description still covers making the field.
        title: "CFP Odds: Bracket and National Title Chances",
        description:
          "College Football Playoff odds for every team: chances to make the playoff, reach the quarterfinals, semifinals and title game, and win the national championship, from 1,000 simulations. Updated daily.",
        navLabel: "CFP",
        navDescription: "College Football Playoff projections",
        archive: true,
        indexed: true,
        sitemap: daily(0.9),
      },
      {
        slug: "conf-data",
        title: "CFP Bids by Conference: Projected College Football Playoff Bids",
        description: "How many College Football Playoff bids each FBS conference is projected to get, and how strong its teams are compared with every other conference.",
        navLabel: "Conf Data",
        navDescription: "Conference CFP bid projections",
        archive: true,
        indexed: true,
        sitemap: weekly(0.7),
      },
      {
        slug: "teams",
        title: "College Football Teams",
        description:
          "Browse all FBS college football teams with analytics, records, and projections.",
        navLabel: "Teams",
        navDescription: "Football teams directory",
        archive: true,
        indexed: true,
        sitemap: weekly(0.8),
      },
      {
        slug: "compare",
        title: "Compare College Football Schedules Side by Side",
        description:
          "Compare any FBS teams' schedules side by side: opponents, results and how hard each game is, from composite ratings.",
        navLabel: "Compare",
        navDescription: "Compare teams side by side",
        archive: true,
        indexed: true,
        sitemap: weekly(0.75),
      },
      {
        slug: "season-info",
        title: "College Football Biggest Upsets, Best Wins & Worst Losses",
        description:
          "The biggest upsets, best wins, and worst losses of the college football season.",
        navLabel: "Season Info",
        navDescription: "Biggest upsets, best wins, and worst losses this season",
        archive: false,
        indexed: true,
        sitemap: daily(0.6),
      },
      {
        slug: "composite-ratings",
        title: "Composite Football Ratings",
        description:
          "A composite college football rating combining 10 independent rating systems, with historical lookup by date.",
        archive: false,
        // The owner's working page, not for search (Dec 2026).
        indexed: false,
      },
      { slug: "team", archive: true, indexed: true }, // team/<name>/; sitemap entries come from the backend's team list
      {
        slug: "bowlpicks",
        title: "Bowl Picks",
        description: "Bowl game picks and standings.",
        archive: false,
        indexed: false,
      },
      {
        slug: "26-27bowlpickresults",
        title: "2026-27 Bowl Picks",
        description: "2026-27 bowl game and College Football Playoff picks and standings.",
        archive: false,
        indexed: false,
      },
      {
        slug: "inputbowlpicks",
        title: "Enter Bowl Picks",
        description: "Enter bowl game and College Football Playoff picks.",
        archive: false,
        indexed: false,
      },
    ],
  },
};

export function sportPage(sport: Sport, slug: string): SportPage | undefined {
  return SPORTS[sport].pages.find((page) => page.slug === slug);
}

/** Pages that appear as navigation tabs, in order. */
export function navPages(sport: Sport): readonly (SportPage & { navLabel: string })[] {
  return SPORTS[sport].pages.filter((p): p is SportPage & { navLabel: string } => !!p.navLabel);
}

/**
 * URL of a sport page, for the current season (`season` null or omitted) or
 * an archived one. Pages without an archive version always get their
 * seasonless URL. Always ends in `/` (trailingSlash).
 */
export function sportPagePath(sport: Sport, slug: string, season?: string | null): string {
  const page = sportPage(sport, slug);
  const seasonSegment = season && page?.archive ? `/${season}` : "";
  return `/${sport}${seasonSegment}/${slug}/`;
}
