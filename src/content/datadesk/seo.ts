// What search results and shared links show for a DataDesk article. The
// headline is written for readers and often leaves the conference out ("High
// Point Has Lapped the Field"), so the page title names what people search
// for, and the description opens with the conference and date.

import { formatSnapshotDate } from "@/components/features/datadesk/format";
import { conferenceSearchName } from "@/lib/conference-pages";
import type { ConferenceSnapshot, SnapshotFigure } from "./types";

type SeoFields = Pick<ConferenceSnapshot, "sport" | "conference" | "date">;

/** "SEC Basketball": the conference as people search for it. */
export function snapshotSubject({ sport, conference }: Pick<SeoFields, "sport" | "conference">): string {
  return `${conferenceSearchName(sport, conference)} ${sport === "basketball" ? "Basketball" : "Football"}`;
}

/** "SEC Basketball Title Race & NCAA Odds: Dec 29, 2026". */
export function snapshotSearchTitle(snapshot: SeoFields): string {
  const date = formatSnapshotDate(snapshot.date).replace(/^(\w{3})\w*/, "$1");
  return `${snapshotSubject(snapshot)} Title Race & ${snapshot.sport === "basketball" ? "NCAA" : "CFP"} Odds: ${date}`;
}

/** The article's own subtitle, after its conference and date. */
export function snapshotSearchDescription(snapshot: SeoFields & Pick<ConferenceSnapshot, "dek">): string {
  return `${snapshotSubject(snapshot)}, ${formatSnapshotDate(snapshot.date)}: ${snapshot.dek}`;
}

/** The article's lead chart: its share image. */
export function snapshotLeadFigure(snapshot: Pick<ConferenceSnapshot, "sections">): SnapshotFigure | undefined {
  return snapshot.sections[0]?.figures[0];
}
