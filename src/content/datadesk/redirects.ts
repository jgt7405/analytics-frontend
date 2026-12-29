// Where a DataDesk address with no article of its own sends the visitor: the
// conference's newest published article, else the list of articles. People
// edit the conference or date in an article's URL (/big10/2026-12-26/, Dec 27
// error report), so the conference is matched loosely.

import { CONFERENCE_DISPLAY_NAMES } from "@/config/display-names";
import {
  DATADESK_PATH,
  conferenceHubPath,
  conferenceSnapshotPath,
  publishedSnapshots,
} from "./conference-snapshots";
import type { ConferenceSnapshot } from "./types";

// Other names people use, keyed as conferenceKey() writes them. The names the
// backend stores ("Southeastern") come from CONFERENCE_DISPLAY_NAMES.
const NICKNAMES: Readonly<Record<string, string>> = {
  aac: "American",
  theamerican: "American",
  ameast: "America East",
  aec: "America East",
  a10: "Atlantic 10",
  atlanticten: "Atlantic 10",
  b10: "Big Ten",
  b1g: "Big Ten",
  big10: "Big Ten",
  b12: "Big 12",
  bigtwelve: "Big 12",
  bigxii: "Big 12",
  bsky: "Big Sky",
  bsouth: "Big South",
  bwest: "Big West",
  colonial: "CAA",
  coastal: "CAA",
  cusa: "Conference USA",
  horizon: "Horizon League",
  ivy: "Ivy League",
  mvc: "Missouri Valley",
  valley: "Missouri Valley",
  mw: "Mountain West",
  mwc: "Mountain West",
  p12: "Pac-12",
  pac: "Pac-12",
  pactwelve: "Pac-12",
  patriot: "Patriot League",
  sbc: "Sun Belt",
  summit: "Summit League",
  unitedathletic: "UAC",
  wac: "UAC",
};

/** "Big-Ten", "big_ten" and "Big Ten Conference" are all "bigten". */
function conferenceKey(name: string): string {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return key.length > "conference".length ? key.replace(/conference$/, "") : key;
}

/** A URL segment as typed; a malformed % escape is left as it is. */
function decoded(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function matchesConference(snapshot: ConferenceSnapshot, key: string): boolean {
  if (key === conferenceKey(snapshot.conferenceSlug) || key === conferenceKey(snapshot.conference)) return true;
  if (NICKNAMES[key] === snapshot.conference) return true;
  return CONFERENCE_DISPLAY_NAMES.some(
    ({ label, stored, aliases = [] }) =>
      label === snapshot.conference && [stored, ...aliases].some((name) => conferenceKey(name) === key),
  );
}

function latestMatch(sport: string, conference: string): ConferenceSnapshot | undefined {
  const key = conferenceKey(decoded(conference));
  return publishedSnapshots().find((s) => s.sport === sport && matchesConference(s, key));
}

/** The page to open for /datadesk/<sport>/<conference>/ typed another way (big10). */
export function datadeskHubFallbackPath(sport: string, conference: string): string {
  const latest = latestMatch(sport, conference);
  return latest ? conferenceHubPath(latest) : DATADESK_PATH;
}

/** The page to open for /datadesk/<sport>/conference-snapshot/<conference>/... */
export function datadeskFallbackPath(sport: string, conference: string): string {
  const latest = latestMatch(sport, conference);
  return latest ? conferenceSnapshotPath(latest) : DATADESK_PATH;
}
