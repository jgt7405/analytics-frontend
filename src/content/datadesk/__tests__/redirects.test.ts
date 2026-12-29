import { CONFERENCE_SNAPSHOTS, conferenceHubPath, conferenceSnapshotPath, latestConferenceSnapshot } from "../conference-snapshots";
import { datadeskFallbackPath, datadeskHubFallbackPath } from "../redirects";

const latestPath = (conference: string) => {
  const latest = latestConferenceSnapshot("basketball", conference);
  return latest ? conferenceSnapshotPath(latest) : "/datadesk/";
};

describe("datadeskFallbackPath", () => {
  it.each(CONFERENCE_SNAPSHOTS.map((s) => [s.conferenceSlug, s.conference]))(
    "sends %s to its own newest article",
    (slug, conference) => {
      expect(datadeskFallbackPath("basketball", slug)).toBe(latestPath(conference));
    },
  );

  it.each([
    ["big10", "Big Ten"],
    ["bigten", "Big Ten"],
    ["b1g", "Big Ten"],
    ["BIG-TEN", "Big Ten"],
    ["Big%20Ten%20Conference", "Big Ten"],
    ["big12", "Big 12"],
    ["a-10", "Atlantic 10"],
    ["c-usa", "Conference USA"],
    ["pac12", "Pac-12"],
    ["maac", "Metro"],
    ["mid-american", "MAC"],
    ["atlantic-coast", "ACC"],
    ["ivy", "Ivy League"],
    // No article until one is published; then this follows it.
    ["sec", "SEC"],
    ["southeastern", "SEC"],
  ])("understands %s as %s", (typed, conference) => {
    expect(datadeskFallbackPath("basketball", typed)).toBe(latestPath(conference));
  });

  it("falls back to the DataDesk page", () => {
    for (const typed of ["nope", "conference", "constructor", "", "%E0%A4%A"]) {
      expect(datadeskFallbackPath("basketball", typed)).toBe("/datadesk/");
    }
    expect(datadeskFallbackPath("football", "acc")).toBe("/datadesk/");
  });
});

describe("datadeskHubFallbackPath", () => {
  it("sends other spellings to the conference's permanent page", () => {
    const bigTen = conferenceHubPath(latestConferenceSnapshot("basketball", "Big Ten")!);
    expect(bigTen).toBe("/datadesk/basketball/big-ten/");
    for (const typed of ["big10", "B1G"]) expect(datadeskHubFallbackPath("basketball", typed)).toBe(bigTen);
  });

  it("falls back to the DataDesk page, never to itself", () => {
    for (const typed of ["nope", "conference-snapshot", "constructor"]) {
      expect(datadeskHubFallbackPath("basketball", typed)).toBe("/datadesk/");
    }
  });
});
