import { render, screen } from "@testing-library/react";
import ProjectedFieldSummary from "../ProjectedFieldSummary";
import type { NCAAProjectionsResponse, NCAATeam } from "@/hooks/useNCAAProjections";

const team = (team_name: string, seed: string, conf: string, category = "") =>
  ({ team_name, seed, full_conference_name: conf, category }) as unknown as NCAATeam;

const data: NCAAProjectionsResponse = {
  tournament_teams: [
    team("Duke", "1", "Atlantic Coast"),
    team("Virginia", "3", "Atlantic Coast"),
    team("Kansas", "2", "Big 12"),
  ],
  first_four_out: [team("Xavier", "", "Big East")],
  next_four_out: [],
  total_auto_bids: 32,
  total_at_large_bids: 44,
  last_updated: "2026-12-15 08:40:08",
};

it("describes the season projection by default", () => {
  render(<ProjectedFieldSummary data={data} />);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toContain("Projected NCAA Tournament field");
  expect(screen.getByText(/projected from 1,000/)).toBeTruthy();
  expect(screen.getByText("Projected seed lines")).toBeTruthy();
});

// The Current Snapshot toggle left the season wording and teams in place
// below the tables (2026-12-15).
it("describes the current snapshot with its own field", () => {
  render(<ProjectedFieldSummary data={{ ...data, mode: "current" }} snapshot />);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toContain("current snapshot");
  expect(screen.queryByText(/1,000/)).toBeNull();
  expect(screen.getByText(/as it stands today/)).toBeTruthy();
  expect(screen.getByText("Seed lines")).toBeTruthy();
  expect(screen.getByText(/every other conference sends one team/)).toBeTruthy();
});

it("shows nothing for a snapshot before any games are played", () => {
  const { container } = render(
    <ProjectedFieldSummary data={{ ...data, current_available: false }} snapshot />,
  );
  expect(container.innerHTML).toBe("");
});
