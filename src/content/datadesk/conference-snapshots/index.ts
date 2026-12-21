// Every published conference snapshot. Add a new one by creating its file
// here and listing it below; the route, static generation and sitemap all
// read this list. Set `draft: true` until it is ready to be found.
//
// URL: /datadesk/<sport>/conference-snapshot/<conference-slug>/<YYYY-MM-DD>/

import type { ConferenceSnapshot } from "../types";
import big1220261221 from "./big-12-2026-12-21";
import bigEast20261218 from "./big-east-2026-12-18";
import bigTen20261222 from "./big-ten-2026-12-22";

export const CONFERENCE_SNAPSHOTS: readonly ConferenceSnapshot[] = [
  bigEast20261218,
  bigTen20261222,
  big1220261221,
];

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
