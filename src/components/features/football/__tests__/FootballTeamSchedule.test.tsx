import { render, screen } from "@testing-library/react";
import FootballTeamSchedule from "../FootballTeamSchedule";
import FootballTeamScheduleChart from "../FootballTeamScheduleChart";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/football/team/Georgia/",
}));

const schedule = [
  { date: "09/06", opponent: "Clemson", location: "Neutral", status: "W", sagarin_rank: 20 },
  { date: "10/04", opponent: "Alabama", location: "Home", status: "L", sagarin_rank: 5 },
];

const postseason = [
  { date: "12/19", opponent: "Utah", location: "Home", status: "W", game_name: "CFP First Round", opp_rnk: 9, team_points: 31, opp_points: 17 },
  { date: "01/01", opponent: "Texas", location: "Neutral", status: "2027-01-01", game_name: "CFP Quarterfinal - Sugar Bowl", opp_rnk: 4, team_points: null, opp_points: null },
];

function column(heading: string) {
  return screen.getByRole("heading", { name: heading }).parentElement!.parentElement!;
}

// Bowl and CFP games sit in their location's column like any other game.
it("puts postseason games in their location's column", () => {
  render(<FootballTeamSchedule schedule={schedule} postseason={postseason} navigateToTeam={jest.fn()} />);
  expect(screen.getAllByRole("heading")).toHaveLength(3);
  const home = column("Home");
  expect(home.textContent).toContain("1-1");
  expect(home.querySelector('[title^="CFP First Round: Utah (#9) - Win"]')).not.toBeNull();
  const neutral = column("Neutral");
  expect(neutral.textContent).toContain("1-0");
  expect(neutral.querySelector('[title^="CFP Quarterfinal - Sugar Bowl: Texas (#4) - Scheduled"]')).not.toBeNull();
});

it("lists postseason games after the regular season in the schedule chart", () => {
  render(<FootballTeamScheduleChart schedule={schedule} postseason={postseason} navigateToTeam={jest.fn()} />);
  const rows = screen.getAllByRole("row").slice(1) as HTMLTableRowElement[];
  expect(rows.map((row) => row.cells[0].textContent)).toEqual(["Sep 6", "Oct 4", "Dec 19", "Jan 1"]);
  expect(rows[2].getAttribute("title")).toBe("CFP First Round");
  expect(rows[2].textContent).toContain("31-17");
  expect(rows[3].textContent).toContain("#4");
});

it("shows only the regular season without postseason games", () => {
  render(<FootballTeamScheduleChart schedule={schedule} navigateToTeam={jest.fn()} />);
  expect(screen.getAllByRole("row")).toHaveLength(3);
});
