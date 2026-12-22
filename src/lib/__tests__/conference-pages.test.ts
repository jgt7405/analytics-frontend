import {
  conferencePageConferences,
  conferencePageCopy,
  conferencePageHeading,
  conferencePagePath,
  conferencePageSlugs,
  pageConference,
} from "@/lib/conference-pages";
import { SPORT_IDS } from "@/config/seasons";
import { sportPage } from "@/config/sports";

describe("pageConference", () => {
  it("accepts display names, stored names and underscores on pages with conference views", () => {
    expect(pageConference("basketball", "standings", "SEC")).toBe("SEC");
    expect(pageConference("basketball", "conf-tourney", "MAAC")).toBe("Metro");
    expect(pageConference("football", "conf-champ", "Big_12")).toBe("Big 12");
    expect(pageConference("football", "wins", ["Mid-American"])).toBe("MAC");
  });

  it("rejects pages without conference views and conferences without their own page", () => {
    expect(pageConference("basketball", "twv", "SEC")).toBeNull();
    expect(pageConference("football", "seed", "SEC")).toBeNull();
    expect(pageConference("football", "standings", "Independent")).toBeNull();
    expect(pageConference("football", "standings", "Big East")).toBeNull();
    expect(pageConference("basketball", "standings", undefined)).toBeNull();
  });
});

describe("conference page copy and paths", () => {
  it("builds an encoded, trailing-slash path", () => {
    expect(conferencePagePath("basketball", "conf-tourney", "Big East")).toBe(
      "/basketball/conf-tourney/?conf=Big%20East",
    );
  });

  it("names the conference the way people search for it", () => {
    expect(conferencePageCopy("basketball", "conf-tourney", "Metro")).toEqual({
      title: "Metro Conference Tournament Odds & Projections",
      description: expect.stringContaining("Metro Conference (formerly MAAC) Tournament odds"),
    });
    expect(conferencePageCopy("football", "standings", "SEC").title).toBe(
      "SEC Football Standings Projections",
    );
  });

  it.each(SPORT_IDS)("every %s conference view is an indexed page with distinct copy", (sport) => {
    const titles = new Set<string>();
    for (const slug of conferencePageSlugs(sport)) {
      expect(sportPage(sport, slug)?.indexed).toBe(true);
      for (const conference of conferencePageConferences(sport)) {
        const { title, description } = conferencePageCopy(sport, slug, conference);
        expect(title.length).toBeLessThanOrEqual(60);
        expect(description.length).toBeLessThanOrEqual(260);
        titles.add(title);
      }
    }
    expect(titles.size).toBe(conferencePageSlugs(sport).length * conferencePageConferences(sport).length);
  });

  it("refuses a page without conference views", () => {
    expect(() => conferencePageCopy("basketball", "twv", "SEC")).toThrow(/conference pages/);
  });
});

describe("conferencePageHeading", () => {
  it("names the conference on pages with a conference heading", () => {
    expect(conferencePageHeading("basketball", "conf-tourney", "SEC")).toBe("SEC Tournament Odds");
    expect(conferencePageHeading("basketball", "seed", "Metro")).toBe(
      "Metro Conference NCAA Tournament Seed Projections",
    );
    expect(conferencePageHeading("basketball", "ncaa-tourney", "Big_12")).toBe(
      "Big 12 NCAA Tournament Odds by Round",
    );
  });

  it("names the conference on the football championship page", () => {
    expect(conferencePageHeading("football", "conf-champ", "SEC")).toBe("SEC Championship Game Odds");
    expect(conferencePageHeading("football", "conf-champ", "Independent")).toBeNull();
  });

  it("is null without a page conference or a heading", () => {
    expect(conferencePageHeading("basketball", "conf-tourney", null)).toBeNull();
    expect(conferencePageHeading("basketball", "conf-tourney", "Nowhere")).toBeNull();
    expect(conferencePageHeading("basketball", "standings", "SEC")).toBeNull();
  });
});
