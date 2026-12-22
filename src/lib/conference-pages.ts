// Conference views that are pages of their own: /basketball/standings/?conf=SEC
// gets its own title, description, canonical and sitemap entry, so a search
// such as "SEC basketball standings projections" or "Big Ten tournament odds"
// has a page to land on. The same pattern as the what-if conference pages
// (src/lib/whatif-conferences.ts), which rank for "<conference> championship
// scenarios" searches (docs/decisions/url-policy.md, addendum 2026-12-04).
// Safe to import from client components.

import type { Sport } from "@/config/seasons";
import { sportPagePath } from "@/config/sports";
import {
  basketballConferenceFormerName,
  basketballConferenceSearchName,
  whatIfConference,
  whatIfConferences,
} from "@/lib/whatif-conferences";

/** Copy for one conference view: title and description, and the link text
 *  pointing at it from the conference's other pages. */
interface ConferencePageCopy {
  title: (name: string) => string;
  description: (name: string, formerly: string | null) => string;
  /** Link text after the conference name ("SEC standings projections"), so lower case. */
  linkLabel: string;
  /** Link text in the other-conference list on the plain page. */
  conferenceLinkLabel: (name: string) => string;
  /** The page's h1 on a conference's view, where the table's own heading
   *  would otherwise name no conference ("Conference Tournament Odds"). */
  heading?: (name: string) => string;
}

const formerlyNote = (formerly: string | null) => (formerly ? ` (formerly ${formerly})` : "");

const BASKETBALL: Record<string, ConferencePageCopy> = {
  standings: {
    title: (name) => `${name} Basketball Standings Projections`,
    description: (name, formerly) =>
      `Projected final ${name}${formerlyNote(formerly)} basketball standings: each team's chance of finishing in every spot, with ties broken by ${name} tiebreakers, from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "standings projections",
    conferenceLinkLabel: (name) => `${name} standings`,
  },
  wins: {
    title: (name) => `${name} Basketball Projected Wins & Win Totals`,
    description: (name, formerly) =>
      `Projected conference wins for every ${name}${formerlyNote(formerly)} basketball team, with the full range of win totals from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "projected wins",
    conferenceLinkLabel: (name) => `${name} projected wins`,
  },
  "conf-tourney": {
    title: (name) => `${name} Tournament Odds & Projections`,
    description: (name, formerly) =>
      `${name}${formerlyNote(formerly)} Tournament odds: each team's chance to reach every round and win the ${name} Tournament and its automatic NCAA bid, from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "conference tournament odds",
    conferenceLinkLabel: (name) => `${name} Tournament odds`,
    heading: (name) => `${name} Tournament Odds`,
  },
  seed: {
    title: (name) => `${name} NCAA Tournament Seed Projections`,
    description: (name, formerly) =>
      `Projected NCAA tournament seeds for ${name}${formerlyNote(formerly)} basketball teams: each team's seed line, ceiling and floor from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "NCAA seed projections",
    conferenceLinkLabel: (name) => `${name} NCAA seeds`,
    heading: (name) => `${name} NCAA Tournament Seed Projections`,
  },
  "ncaa-tourney": {
    title: (name) => `${name} NCAA Tournament Odds by Round`,
    description: (name, formerly) =>
      `${name}${formerlyNote(formerly)} teams' NCAA tournament odds: the chance of making the field and reaching each round, through the national championship, from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "NCAA tournament odds",
    conferenceLinkLabel: (name) => `${name} NCAA odds`,
    heading: (name) => `${name} NCAA Tournament Odds by Round`,
  },
};

const FOOTBALL: Record<string, ConferencePageCopy> = {
  standings: {
    title: (name) => `${name} Football Standings Projections`,
    description: (name) =>
      `Projected final ${name} football standings: each team's chance of finishing in every spot and reaching the ${name} Championship Game, with ${name} tiebreakers applied, from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "standings projections",
    conferenceLinkLabel: (name) => `${name} standings`,
  },
  wins: {
    title: (name) => `${name} Football Win Projections & Win Totals`,
    description: (name) =>
      `Projected conference and overall wins for every ${name} football team, with the full range of win totals from 1,000 simulated seasons. Updated daily.`,
    linkLabel: "projected wins",
    conferenceLinkLabel: (name) => `${name} projected wins`,
  },
  "conf-champ": {
    title: (name) => `${name} Championship Game Odds & Projections`,
    description: (name) =>
      `Each ${name} football team's chance of playing in and winning the ${name} Championship Game, from 1,000 simulated seasons with ${name} tiebreakers applied. Updated daily.`,
    linkLabel: "championship game odds",
    conferenceLinkLabel: (name) => `${name} title game odds`,
    heading: (name) => `${name} Championship Game Odds`,
  },
};

const COPY: Record<Sport, Record<string, ConferencePageCopy>> = {
  basketball: BASKETBALL,
  football: FOOTBALL,
};

/** Pages whose conference views are pages of their own, in link order. */
export function conferencePageSlugs(sport: Sport): string[] {
  return Object.keys(COPY[sport]);
}

/** Conferences with their own view: Division I basketball, FBS football
 *  without Independents (the what-if lists). */
export function conferencePageConferences(sport: Sport): readonly string[] {
  return whatIfConferences(sport);
}

/** The display name of a ?conf= value that is a page of its own on this
 *  page, or null (stored names, aliases and underscores accepted). */
export function pageConference(
  sport: Sport,
  slug: string,
  raw: string | string[] | null | undefined,
): string | null {
  return COPY[sport][slug] ? whatIfConference(raw, sport) : null;
}

/** Canonical path of a conference's view of a page. */
export function conferencePagePath(sport: Sport, slug: string, conference: string): string {
  return `${sportPagePath(sport, slug)}?conf=${encodeURIComponent(conference)}`;
}

/** The name a conference goes by in titles and text ("Metro Conference", not "Metro"). */
export function conferenceSearchName(sport: Sport, conference: string): string {
  return sport === "basketball" ? basketballConferenceSearchName(conference) : conference;
}

/** Title and description of a conference's view of a page. */
export function conferencePageCopy(
  sport: Sport,
  slug: string,
  conference: string,
): { title: string; description: string } {
  const copy = COPY[sport][slug];
  if (!copy) throw new Error(`${sport}/${slug} has no conference pages (src/lib/conference-pages.ts)`);
  const name = conferenceSearchName(sport, conference);
  const formerly = sport === "basketball" ? basketballConferenceFormerName(conference) : null;
  return { title: copy.title(name), description: copy.description(name, formerly) };
}

/** Link text for a page in a conference's "more pages" list. */
export function conferencePageLinkLabel(sport: Sport, slug: string): string {
  return COPY[sport][slug]?.linkLabel ?? slug;
}

/** Link text for a conference in a page's conference list. */
export function conferenceLinkLabel(sport: Sport, slug: string, conference: string): string {
  const copy = COPY[sport][slug];
  const name = conferenceSearchName(sport, conference);
  return copy ? copy.conferenceLinkLabel(name) : name;
}

/** The h1 of a conference's view of a page, or null where the page has no
 *  conference heading or the conference no page of its own. */
export function conferencePageHeading(
  sport: Sport,
  slug: string,
  raw: string | string[] | null | undefined,
): string | null {
  const heading = COPY[sport][slug]?.heading;
  const conference = pageConference(sport, slug, raw);
  return heading && conference ? heading(conferenceSearchName(sport, conference)) : null;
}
