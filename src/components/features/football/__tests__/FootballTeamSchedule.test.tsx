import { render, screen } from "@testing-library/react";
import FootballTeamSchedule from "../FootballTeamSchedule";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/football/team/Georgia/",
}));

const schedule = [
  { date: "09/06", opponent: "Clemson", location: "Neutral", status: "W", sagarin_rank: 20 },
  { date: "10/04", opponent: "Alabama", location: "Home", status: "L", sagarin_rank: 5 },
];

const postseason = [
  { date: "12/19", opponent: "Utah", status: "W", game_name: "CFP First Round", opp_rnk: 9 },
  { date: "01/01", opponent: "Texas", status: "2027-01-01", game_name: "CFP Quarterfinal - Sugar Bowl", opp_rnk: 4 },
];

function column(heading: string) {
  return screen.getByRole("heading", { name: heading }).parentElement!.parentElement!;
}

// Bowl and CFP games get their own column, so the Away / Neutral / Home
// records stay regular-season only.
it("lists postseason games in their own column", () => {
  render(<FootballTeamSchedule schedule={schedule} postseason={postseason} navigateToTeam={jest.fn()} />);
  expect(column("Neutral").textContent).toContain("1-0");
  expect(column("Home").textContent).toContain("0-1");
  const bowls = column("Postseason");
  expect(bowls.textContent).toContain("1-0");
  expect(bowls.querySelector('[title^="CFP First Round: Utah (#9) - Win"]')).not.toBeNull();
  expect(bowls.querySelector('[title^="CFP Quarterfinal - Sugar Bowl: Texas (#4) - Scheduled"]')).not.toBeNull();
});

it("shows no postseason column without postseason games", () => {
  render(<FootballTeamSchedule schedule={schedule} navigateToTeam={jest.fn()} />);
  expect(screen.queryByRole("heading", { name: "Postseason" })).toBeNull();
  expect(screen.getAllByRole("heading")).toHaveLength(3);
});
