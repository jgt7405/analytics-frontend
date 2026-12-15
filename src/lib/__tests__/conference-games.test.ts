import { conferenceGameLists, shortDateLabel } from "@/lib/conference-games";
import type { UpcomingGame } from "@/types/gamePreview";

function game(
  date: string,
  away: string,
  home: string,
  homeProb: number | null,
  extra: Partial<UpcomingGame> = {},
): UpcomingGame {
  return {
    date: "",
    date_sort: date,
    home_team: home,
    away_team: away,
    home_team_logo: "",
    away_team_logo: "",
    home_team_conference: "Big 12",
    away_team_conference: "Big 12",
    home_team_color: "",
    away_team_color: "",
    is_conference_game: true,
    location: "",
    home_win_prob: homeProb,
    away_win_prob: homeProb === null ? null : 1 - homeProb,
    win_prob: homeProb,
    label: "",
    is_next_game_for_both: false,
    game_id: `${date}-${away}-${home}`.toLowerCase(),
    ...extra,
  };
}

describe("shortDateLabel", () => {
  it("names the weekday and month", () => {
    expect(shortDateLabel("2027-01-02")).toBe("Sat., Jan. 2");
    expect(shortDateLabel("2027-03-06 00:00:00")).toBe("Sat., March 6");
  });
});

describe("conferenceGameLists", () => {
  const today = "2027-01-02";

  it("lists the next games in date order with the favorite's chance", () => {
    const lists = conferenceGameLists(
      [
        // Jan 16 is past the 14-day preview window (Jan 2 to Jan 15).
        game("2027-01-16", "Kansas", "Houston", 0.62),
        game("2027-01-15", "Iowa State", "Cincinnati", 0.7, { is_conference_game: true }),
        game("2027-01-02", "West Virginia", "Kansas", 0.812),
        game("2027-01-01", "Utah", "BYU", 0.7), // already played
        game("2027-01-03", "TCU", "Baylor", null), // no probability
        game("2027-01-04", "Utah", "Arizona", 0.9, { is_conference_game: false }),
      ],
      today,
    );
    expect(lists.remaining).toBe(4);
    expect(lists.next).toEqual([
      {
        gameId: "2027-01-02-west virginia-kansas",
        dateLabel: "Sat., Jan. 2",
        away: "West Virginia",
        home: "Kansas",
        neutral: false,
        favorite: "Kansas",
        favoritePct: 81,
        hasPreview: true,
      },
      expect.objectContaining({ away: "Iowa State", favorite: "Cincinnati", hasPreview: true }),
      expect.objectContaining({ away: "Kansas", favorite: "Houston", favoritePct: 62, hasPreview: false }),
    ]);
    expect(lists.tossUps).toEqual([]);
  });

  it("names the road team when it is favored, and neutral sites", () => {
    const [line] = conferenceGameLists(
      [game("2027-03-12", "Houston", "Kansas", 0.3, { location: "Neutral" })],
      today,
    ).next;
    expect(line).toMatchObject({ favorite: "Houston", favoritePct: 70, neutral: true });
  });

  it("picks the closest later games as toss-ups, closest first", () => {
    const games = [
      game("2027-01-02", "A", "B", 0.5),
      game("2027-01-10", "C", "D", 0.58),
      game("2027-01-11", "E", "F", 0.45),
      game("2027-01-12", "G", "H", 0.75),
    ];
    const lists = conferenceGameLists(games, today, 1);
    expect(lists.next.map((l) => l.home)).toEqual(["B"]);
    expect(lists.tossUps.map((l) => [l.home, l.favoritePct])).toEqual([
      ["F", 55],
      ["D", 58],
    ]);
  });

  it("is empty without games", () => {
    expect(conferenceGameLists(undefined, today)).toEqual({ remaining: 0, next: [], tossUps: [] });
  });
});
