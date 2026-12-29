import { CONFERENCE_SNAPSHOTS, publishedSnapshots, relatedSnapshots } from "../conference-snapshots";
import { snapshotSearchDescription, snapshotSearchTitle, snapshotSubject } from "../seo";

describe("DataDesk search titles and descriptions", () => {
  it("names the conference, sport and date", () => {
    const sec = { sport: "basketball", conference: "SEC", date: "2026-12-29", dek: "Florida opened at 84%." } as const;
    expect(snapshotSearchTitle(sec)).toBe("SEC Basketball Title Race & NCAA Odds: Dec 29, 2026");
    expect(snapshotSearchDescription(sec)).toBe("SEC Basketball, December 29, 2026: Florida opened at 84%.");
  });

  it("gives every article its own title, short enough to show in full", () => {
    const titles = CONFERENCE_SNAPSHOTS.map(snapshotSearchTitle);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles.filter((title) => title.length > 70)).toEqual([]);
  });

  it("opens every description with the conference", () => {
    for (const snapshot of CONFERENCE_SNAPSHOTS) {
      expect(snapshotSearchDescription(snapshot).startsWith(snapshotSubject(snapshot))).toBe(true);
    }
  });
});

describe("relatedSnapshots", () => {
  const published = publishedSnapshots();

  it("never links an article to itself or to a draft", () => {
    for (const snapshot of CONFERENCE_SNAPSHOTS) {
      const related = relatedSnapshots(snapshot);
      expect(related).toHaveLength(6);
      expect(related).not.toContain(snapshot);
      expect(related.some((s) => s.draft)).toBe(false);
    }
  });

  it("links every published article from six others", () => {
    const linked = published.flatMap(relatedSnapshots);
    for (const snapshot of published) expect(linked.filter((s) => s === snapshot)).toHaveLength(6);
  });
});
