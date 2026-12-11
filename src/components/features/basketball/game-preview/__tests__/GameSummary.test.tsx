import { render } from "@testing-library/react";
import GameSummary, { summaryToShow } from "../GameSummary";
import type { UpcomingGame } from "@/types/gamePreview";

function game(overrides: Partial<UpcomingGame> = {}): UpcomingGame {
  return {
    date: "12/12",
    date_sort: "2026-12-12",
    home_team: "Providence",
    away_team: "Butler",
    home_team_logo: "",
    away_team_logo: "",
    home_team_conference: "Big East",
    away_team_conference: "Big East",
    home_team_color: "",
    away_team_color: "",
    is_conference_game: true,
    location: "",
    home_win_prob: 0.72,
    away_win_prob: 0.28,
    win_prob: 0.72,
    home_projected_margin: 5.8,
    label: "",
    is_next_game_for_both: true,
    game_id: "2026-12-12-butler-providence",
    ...overrides,
  };
}

describe("game preview written summary", () => {
  it("keeps the server's text for the game the page opened with, or none picked", () => {
    expect(summaryToShow(null, null)).toBe("server");
    expect(summaryToShow(null, game())).toBe("server");
    expect(summaryToShow(game(), game())).toBe("server");
  });

  it("writes a picked game's own prediction, from the list page too", () => {
    const other = game({ game_id: "2026-12-11-army-columbia" });
    expect(summaryToShow(other, game())).toBe("picked");
    expect(summaryToShow(other, null)).toBe("picked");
  });

  it("shows nothing for a picked game against a non-D1 team", () => {
    expect(summaryToShow(game({ game_id: "x", away_team_conference: "" }), game())).toBeNull();
  });

  it("states the pick, margin and chance to win", () => {
    const { container } = render(<GameSummary game={game()} />);
    const text = container.textContent?.replace(/\s+/g, " ") ?? "";
    expect(text).toContain("Butler vs Providence prediction");
    expect(text).toContain("Providence is favored by 6 points, with a 72% chance to beat Butler (28%) at Providence");
    expect(text).toContain("Win probabilities and the projected margin come from");
  });
});
