import {
  CONFERENCE_SNAPSHOTS,
  latestConferenceSnapshot,
  publishedSnapshots,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";
import { teamPagePath } from "@/lib/display-names";

describe("DataDesk snapshots", () => {
  it("links published snapshots only, newest first", () => {
    const published = publishedSnapshots();
    expect(published.some((s) => s.draft)).toBe(false);
    expect(published).toHaveLength(CONFERENCE_SNAPSHOTS.filter((s) => !s.draft).length);
    const dates = published.map((s) => s.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("finds a conference's newest published snapshot", () => {
    const snapshot = latestConferenceSnapshot("basketball", "Big East");
    expect(snapshot?.conferenceSlug).toBe("big-east");
    expect(snapshotLinkLabel(snapshot!)).toMatch(/^Big East DataDesk snapshot: \w+ \d+, \d{4}$/);
    expect(latestConferenceSnapshot("football", "Big East")).toBeUndefined();
  });

  it("names each team once, the way its page's URL does", () => {
    for (const snapshot of CONFERENCE_SNAPSHOTS) {
      expect(new Set(snapshot.teams).size).toBe(snapshot.teams.length);
      for (const team of snapshot.teams) {
        expect(teamPagePath(snapshot.sport, team)).toBe(`/${snapshot.sport}/team/${encodeURIComponent(team)}/`);
      }
    }
  });
});
