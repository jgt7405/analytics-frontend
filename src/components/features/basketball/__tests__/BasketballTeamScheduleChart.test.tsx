import { render, screen } from "@testing-library/react";
import BasketballTeamScheduleChart from "../BasketballTeamScheduleChart";
import { useBasketballUpcomingGames } from "@/hooks/useBasketballUpcomingGames";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/basketball/team/BYU/",
}));
jest.mock("@/hooks/useBasketballUpcomingGames", () => ({
  useBasketballUpcomingGames: jest.fn(),
}));

const schedule = [
  { date: "12/10", opponent: "Utah", location: "Home", status: "W", kenpom_rank: 60, team_points: 80, opp_points: 70 },
  { date: "12/15", opponent: "Weber State", location: "Home", status: "Scheduled", kenpom_rank: 200 },
  { date: "12/19", opponent: "San Diego State", location: "Neutral", status: "Scheduled", kenpom_rank: 40 },
  { date: "1/3", opponent: "Kansas", location: "Away", status: "Scheduled", kenpom_rank: 10 },
];

// The upcoming list: BYU's next game, and a later game inside the 7-day
// window that is neither team's next game (2026-12-15 report).
const games = [
  { game_id: "2026-12-15-byu-weber-state", is_next_game_for_both: true, home_team: "BYU", away_team: "Weber State", date_sort: "2026-12-15" },
  { game_id: "2026-12-19-byu-san-diego-state", is_next_game_for_both: false, home_team: "BYU", away_team: "San Diego State", date_sort: "2026-12-19" },
  { game_id: "2026-12-16-duke-unc", is_next_game_for_both: true, home_team: "Duke", away_team: "UNC", date_sort: "2026-12-16" },
];

it("links a preview for every upcoming game that has one, not only the next", () => {
  (useBasketballUpcomingGames as jest.Mock).mockReturnValue({ data: { games } });
  render(<BasketballTeamScheduleChart schedule={schedule} navigateToTeam={jest.fn()} teamName="BYU" />);
  const links = screen.getAllByRole("link", { name: "Preview" });
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/basketball/game-preview?game=2026-12-15-byu-weber-state",
    "/basketball/game-preview?game=2026-12-19-byu-san-diego-state",
  ]);
  // A game past the window, and a played game, get no link.
  const rows = screen.getAllByRole("row").slice(1) as HTMLTableRowElement[];
  expect(rows[0].textContent).toContain("80-70");
  expect(rows[3].querySelector("a[href*='game-preview']")).toBeNull();
});

it("shows no preview links while the upcoming list is unavailable", () => {
  (useBasketballUpcomingGames as jest.Mock).mockReturnValue({ data: undefined });
  render(<BasketballTeamScheduleChart schedule={schedule} navigateToTeam={jest.fn()} teamName="BYU" />);
  expect(screen.queryByRole("link", { name: "Preview" })).toBeNull();
});
