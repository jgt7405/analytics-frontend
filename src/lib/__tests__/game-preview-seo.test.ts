import {
  chanceLabel,
  chanceWithArticle,
  easternToday,
  findPreviewGame,
  indexablePreviewGames,
  sitemapPreviewGames,
  PREVIEW_DAYS,
  gameDate,
  gameFavorite,
  favoriteMargin,
  gamePreviewDescription,
  gamePreviewPath,
  gamePreviewTitle,
  gameSite,
  relatedPreviewGames,
  teamPreviewGame,
} from "@/lib/game-preview-seo";
import type { UpcomingGame } from "@/types/gamePreview";

function game(overrides: Partial<UpcomingGame> = {}): UpcomingGame {
  return {
    date: "11/28",
    date_sort: "2026-11-28",
    home_team: "Dayton",
    away_team: "Nevada",
    home_team_logo: "",
    away_team_logo: "",
    home_team_conference: "Atlantic 10",
    away_team_conference: "Mountain West",
    home_team_color: "",
    away_team_color: "",
    is_conference_game: false,
    location: "Home",
    home_win_prob: 0.6449,
    away_win_prob: 0.3551,
    win_prob: 0.6449,
    label: "",
    is_next_game_for_both: true,
    game_id: "2026-11-28-dayton-nevada",
    ...overrides,
  };
}

describe("game preview search wording", () => {
  it("dates the game by its calendar day, not the server's time zone", () => {
    expect(gameDate("2026-11-28")).toEqual({
      short: "Nov 28",
      long: "Saturday, November 28, 2026",
    });
    expect(gameDate("2027-03-01")?.long).toBe("Monday, March 1, 2027");
    expect(gameDate("11/28")).toBeNull();
  });

  it("names the favorite and both chances in whole percents", () => {
    expect(gameFavorite(game())).toEqual({
      team: "Dayton",
      opponent: "Nevada",
      pct: 64,
      opponentPct: 36,
    });
    expect(gameFavorite(game({ home_win_prob: 0.3, away_win_prob: 0.7 }))?.team).toBe("Nevada");
  });

  it("has no favorite without probabilities or in a 50-50 game", () => {
    expect(gameFavorite(game({ home_win_prob: null }))).toBeNull();
    expect(gameFavorite(game({ home_win_prob: 0.501, away_win_prob: 0.499 }))).toBeNull();
  });

  it("words the title and description the way the game is searched", () => {
    expect(gamePreviewTitle(game())).toBe("Nevada vs Dayton Prediction: Dayton 64% to Win (Nov 28)");
    expect(gamePreviewTitle(game({ home_win_prob: null }))).toBe(
      "Nevada vs Dayton Prediction & Preview (Nov 28)",
    );
    expect(gamePreviewDescription(game())).toMatch(
      /^Nevada vs Dayton prediction \(Nov 28\): Dayton has a 64% chance to win\. /,
    );
    expect(gamePreviewDescription(game({ home_win_prob: null }))).toMatch(
      /^Nevada vs Dayton prediction \(Nov 28\): Ratings/,
    );
  });

  it("puts the projected margin and chance to win in the title and description", () => {
    const withMargin = game({ home_projected_margin: 5.8 });
    expect(gamePreviewTitle(withMargin)).toBe(
      "Nevada vs Dayton Prediction: Dayton by 6, 64% to Win (Nov 28)",
    );
    expect(gamePreviewDescription(withMargin)).toMatch(
      /: Dayton is projected to win by 6, with a 64% chance to win\. /,
    );
    // Away favorite: a negative home margin
    expect(
      gamePreviewTitle(game({ home_win_prob: 0.2, away_win_prob: 0.8, home_projected_margin: -10.4 })),
    ).toBe("Nevada vs Dayton Prediction: Nevada by 10, 80% to Win (Nov 28)");
    expect(
      gamePreviewTitle(game({ home_win_prob: 0.9999, away_win_prob: 0.0001, home_projected_margin: 31.2 })),
    ).toBe("Nevada vs Dayton Prediction: Dayton by 31, >99% to Win (Nov 28)");
  });

  it("drops a margin that is missing, rounds to zero or picks the other team", () => {
    expect(favoriteMargin(game())).toBeNull();
    expect(favoriteMargin(game({ home_projected_margin: null }))).toBeNull();
    expect(favoriteMargin(game({ home_projected_margin: 0.3 }))).toBe(1);
    expect(favoriteMargin(game({ home_projected_margin: -0.4 }))).toBeNull();
    expect(favoriteMargin(game({ home_win_prob: null, home_projected_margin: 4 }))).toBeNull();
  });

  it("says where the game is played", () => {
    expect(gameSite(game())).toBe("at Dayton");
    expect(gameSite(game({ location: "Neutral" }))).toBe("on a neutral court");
  });

  it("finds the game a ?game= value names and builds its URL", () => {
    const games = [game(), game({ game_id: "2026-11-29-a-b" })];
    expect(findPreviewGame(games, "2026-11-29-a-b")?.game_id).toBe("2026-11-29-a-b");
    expect(findPreviewGame(games, ["2026-11-28-dayton-nevada"])?.home_team).toBe("Dayton");
    expect(findPreviewGame(games, "played-already")).toBeNull();
    expect(findPreviewGame(undefined, "2026-11-28-dayton-nevada")).toBeNull();
    expect(gamePreviewPath("2026-11-28-st.-john's-x")).toBe(
      "/basketball/game-preview/?game=2026-11-28-st.-john's-x",
    );
  });

  it("indexes only dated, upcoming, D1-vs-D1 games with known teams", () => {
    const today = "2026-11-28";
    const games = [
      game(),
      game({ game_id: "past", date_sort: "2026-11-27" }),
      game({ game_id: "non-d1", away_team: "Lane", away_team_conference: "" }),
      game({ game_id: "tbd", away_team: "Maui Invitational - TBD" }),
      game({ game_id: "later", date_sort: "2026-12-02" }),
    ];
    expect(indexablePreviewGames(games, today).map((g) => g.game_id)).toEqual([
      "2026-11-28-dayton-nevada",
      "later",
    ]);
    expect(indexablePreviewGames(undefined, today)).toEqual([]);
  });

  it("lists the next fourteen days' games in the sitemap", () => {
    const games = [
      game({ game_id: "yesterday", date_sort: "2026-11-29" }),
      game({ game_id: "today", date_sort: "2026-11-30" }),
      game({ game_id: "tomorrow", date_sort: "2026-12-01" }),
      game({ game_id: "day8", date_sort: "2026-12-07" }),
      game({ game_id: "day14", date_sort: "2026-12-13" }),
      game({ game_id: "day15", date_sort: "2026-12-14" }),
    ];
    // Month boundary: Nov 30 + 14 days = Dec 14, left out.
    expect(PREVIEW_DAYS).toBe(14);
    expect(sitemapPreviewGames(games, "2026-11-30").map((g) => g.game_id)).toEqual([
      "today",
      "tomorrow",
      "day8",
      "day14",
    ]);
    expect(sitemapPreviewGames(undefined, "2026-11-30")).toEqual([]);
  });

  it("takes today from the Eastern clock", () => {
    // 03:00 UTC on Nov 29 is still Nov 28 in New York.
    expect(easternToday(new Date("2026-11-29T03:00:00Z"))).toBe("2026-11-28");
  });

  it("never shows a 100% or 0% chance", () => {
    expect(chanceLabel(100)).toBe(">99%");
    expect(chanceLabel(0)).toBe("<1%");
    expect(chanceLabel(64)).toBe("64%");
    expect(
      gamePreviewDescription(game({ home_win_prob: 0.997, away_win_prob: 0.003 })),
    ).toContain("Dayton has a >99% chance to win.");
  });
});

describe("teamPreviewGame", () => {
  const today = "2026-11-28";
  it("finds the team's next indexable game, home or away", () => {
    const games = [
      game({ game_id: "later", date_sort: "2026-12-02", home_team: "Duke", away_team: "Harvard" }),
      game({ game_id: "next", date_sort: "2026-11-29", home_team: "Kansas", away_team: "Duke" }),
      game({ game_id: "other", date_sort: "2026-11-29" }),
    ];
    expect(teamPreviewGame(games, "Duke", today)?.game_id).toBe("next");
    expect(teamPreviewGame(games, "Dayton", today)?.game_id).toBe("other");
  });

  it("skips played, non-Division I and placeholder games", () => {
    expect(teamPreviewGame([game({ date_sort: "2026-11-27" })], "Dayton", today)).toBeNull();
    expect(teamPreviewGame([game({ away_team_conference: "" })], "Dayton", today)).toBeNull();
    expect(teamPreviewGame([game({ away_team: "Maui Invitational - TBD" })], "Dayton", today)).toBeNull();
    expect(teamPreviewGame(undefined, "Dayton", today)).toBeNull();
  });

  it("reads 'an 88%' and 'a 72%'", () => {
    expect(chanceWithArticle(88)).toBe("an 88%");
    expect(chanceWithArticle(8)).toBe("an 8%");
    expect(chanceWithArticle(11)).toBe("an 11%");
    expect(chanceWithArticle(18)).toBe("an 18%");
    expect(chanceWithArticle(72)).toBe("a 72%");
    expect(chanceWithArticle(100)).toBe("a >99%");
  });
});

describe("gamePreviewDescription", () => {
  it("fits a search result and says 'an 81%'", () => {
    const description = gamePreviewDescription(
      game({
        away_team: "Southeastern Louisiana",
        home_team: "Lamar",
        home_win_prob: 0.81,
        away_win_prob: 0.19,
        home_projected_margin: 9,
      }),
    );
    expect(description).toContain("with an 81% chance to win.");
    expect(description.length).toBeLessThanOrEqual(165);
  });
});

describe("relatedPreviewGames", () => {
  const current = game();
  it("finds each team's next game, once for a rematch", () => {
    const next = game({ game_id: "next", date_sort: "2026-12-02", away_team: "Duke" });
    const last = game({ game_id: "last", date_sort: "2026-12-05", away_team: "Duke" });
    expect(relatedPreviewGames([last, current, next], current).next.map((g) => g.game_id)).toEqual(["next"]);
    const rematch = game({ game_id: "rematch", date_sort: "2026-12-01" });
    expect(relatedPreviewGames([current, rematch], current).next.map((g) => g.game_id)).toEqual(["rematch"]);
  });

  it("lists the day's other games, the teams' conferences first, up to the limit", () => {
    const other = (id: string, conference: string) =>
      game({ game_id: id, home_team: id, away_team: `${id} foe`, home_team_conference: conference, away_team_conference: "SEC" });
    const games = [other("a", "SEC"), current, other("b", "Atlantic 10"), other("c", "SEC")];
    expect(relatedPreviewGames(games, current, 2).sameDay.map((g) => g.game_id)).toEqual(["b", "a"]);
  });
});
