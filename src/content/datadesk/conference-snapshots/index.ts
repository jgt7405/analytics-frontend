// Every published conference snapshot. Add a new one by creating its file
// here and listing it below; the route, static generation, sitemap,
// /datadesk/ and the links from conference, team and game pages all read
// this list. Set `draft: true` until it is ready to be found.
//
// URL: /datadesk/<sport>/conference-snapshot/<conference-slug>/<YYYY-MM-DD>/

import { formatSnapshotDate } from "@/components/features/datadesk/format";
import type { ConferenceSnapshot } from "../types";
import acc20261226 from "./acc-2026-12-26";
import americaEast20261226 from "./america-east-2026-12-26";
import american20261227 from "./american-2026-12-27";
import asun20261227 from "./asun-2026-12-27";
import atlantic1020261227 from "./atlantic-10-2026-12-27";
import big1220261221 from "./big-12-2026-12-21";
import big1220261231 from "./big-12-2026-12-31";
import bigEast20261218 from "./big-east-2026-12-18";
import bigSky20261227 from "./big-sky-2026-12-27";
import bigSouth20261227 from "./big-south-2026-12-27";
import bigTen20261222 from "./big-ten-2026-12-22";
import bigWest20261227 from "./big-west-2026-12-27";
import caa20261227 from "./caa-2026-12-27";
import conferenceUsa20261227 from "./conference-usa-2026-12-27";
import horizonLeague20261227 from "./horizon-league-2026-12-27";
import ivyLeague20261227 from "./ivy-league-2026-12-27";
import mac20261227 from "./mac-2026-12-27";
import meac20261227 from "./meac-2026-12-27";
import metro20261227 from "./metro-2026-12-27";
import missouriValley20261227 from "./missouri-valley-2026-12-27";
import mountainWest20261227 from "./mountain-west-2026-12-27";
import nec20261227 from "./nec-2026-12-27";
import ovc20261227 from "./ovc-2026-12-27";
import pac1220261227 from "./pac-12-2026-12-27";
import patriotLeague20261227 from "./patriot-league-2026-12-27";
import sec20261229 from "./sec-2026-12-29";
import socon20261227 from "./socon-2026-12-27";
import southland20261227 from "./southland-2026-12-27";
import summitLeague20261227 from "./summit-league-2026-12-27";
import sunBelt20261227 from "./sun-belt-2026-12-27";
import swac20261227 from "./swac-2026-12-27";
import uac20261227 from "./uac-2026-12-27";
import wcc20261227 from "./wcc-2026-12-27";

export const CONFERENCE_SNAPSHOTS: readonly ConferenceSnapshot[] = [
  bigEast20261218,
  bigTen20261222,
  big1220261221,
  acc20261226,
  americaEast20261226,
  american20261227,
  atlantic1020261227,
  asun20261227,
  bigSky20261227,
  bigSouth20261227,
  bigWest20261227,
  conferenceUsa20261227,
  caa20261227,
  horizonLeague20261227,
  ivyLeague20261227,
  metro20261227,
  mac20261227,
  meac20261227,
  missouriValley20261227,
  mountainWest20261227,
  nec20261227,
  ovc20261227,
  patriotLeague20261227,
  socon20261227,
  southland20261227,
  swac20261227,
  summitLeague20261227,
  sunBelt20261227,
  wcc20261227,
  uac20261227,
  pac1220261227,
  sec20261229,
  big1220261231,
];

/** The page that lists every published article. */
export const DATADESK_PATH = "/datadesk/";

/** Published articles, newest first. Drafts are never linked. */
export function publishedSnapshots(): ConferenceSnapshot[] {
  return CONFERENCE_SNAPSHOTS.filter((s) => !s.draft).sort((a, b) => b.date.localeCompare(a.date));
}

const POWER_CONFERENCES = new Set(["ACC", "Big 12", "Big East", "Big Ten", "SEC"]);

/**
 * Published articles in the /datadesk/ list's order: power conferences newest
 * first, the other conferences A to Z. The group with the newest article leads.
 */
export function listedSnapshots(): ConferenceSnapshot[] {
  const newestFirst = publishedSnapshots();
  const isPower = (s: ConferenceSnapshot) => POWER_CONFERENCES.has(s.conference);
  const power = newestFirst.filter(isPower);
  const others = newestFirst
    .filter((s) => !isPower(s))
    .sort((a, b) => a.conference.localeCompare(b.conference, "en"));
  return newestFirst[0] === power[0] ? [...power, ...others] : [...others, ...power];
}

const RELATED = 6;

/**
 * The published articles an article links to: the ones after it in the
 * /datadesk/ list, wrapping around, so each article is linked from others
 * (the newest six got every link before).
 */
export function relatedSnapshots(snapshot: ConferenceSnapshot): ConferenceSnapshot[] {
  const listed = listedSnapshots();
  const at = listed.indexOf(snapshot);
  return [...listed.slice(at + 1), ...listed.slice(0, Math.max(at, 0))].slice(0, RELATED);
}

/** A conference's newest published snapshot (display name), if it has one. */
export function latestConferenceSnapshot(
  sport: ConferenceSnapshot["sport"],
  conference: string,
): ConferenceSnapshot | undefined {
  return publishedSnapshots().find((s) => s.sport === sport && s.conference === conference);
}

/** A conference's published snapshots by URL segment, newest first. */
export function conferenceSnapshots(
  sport: ConferenceSnapshot["sport"],
  conferenceSlug: string,
): ConferenceSnapshot[] {
  return publishedSnapshots().filter((s) => s.sport === sport && s.conferenceSlug === conferenceSlug);
}

/** The newest published snapshot of each conference that has one. */
export function latestPerConference(sport: ConferenceSnapshot["sport"]): ConferenceSnapshot[] {
  return publishedSnapshots().filter(
    (s) => s.sport === sport && latestConferenceSnapshot(sport, s.conference) === s,
  );
}

/** A conference's permanent page: /datadesk/basketball/sec/. */
export function conferenceHubPath(snapshot: Pick<ConferenceSnapshot, "sport" | "conferenceSlug">): string {
  return `${DATADESK_PATH}${snapshot.sport}/${snapshot.conferenceSlug}/`;
}

/** Link text: "Big East DataDesk snapshot: December 18, 2026". */
export function snapshotLinkLabel(snapshot: Pick<ConferenceSnapshot, "conference" | "date">): string {
  return `${snapshot.conference} DataDesk snapshot: ${formatSnapshotDate(snapshot.date)}`;
}

export function conferenceSnapshotPath(
  snapshot: Pick<ConferenceSnapshot, "sport" | "conferenceSlug" | "date">,
): string {
  return `/datadesk/${snapshot.sport}/conference-snapshot/${snapshot.conferenceSlug}/${snapshot.date}/`;
}

export function findConferenceSnapshot(
  sport: ConferenceSnapshot["sport"],
  conferenceSlug: string,
  date: string,
): ConferenceSnapshot | undefined {
  return CONFERENCE_SNAPSHOTS.find(
    (s) =>
      s.sport === sport &&
      s.conferenceSlug === conferenceSlug &&
      s.date === date,
  );
}
