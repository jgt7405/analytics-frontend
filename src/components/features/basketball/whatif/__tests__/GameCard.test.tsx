import { fireEvent, render, screen } from "@testing-library/react";
import { GameCard } from "../GameCard";
import type { WhatIfGame } from "@/hooks/useBasketballWhatIf";

// A non-Division I opponent comes from the backend as "Unknown", id -1. The
// proxy rejects negative winner ids, so that side must not be pickable.
const game: WhatIfGame = {
  game_id: 2171,
  date: "2026-12-12",
  home_team: "Troy",
  away_team: "Unknown",
  home_team_id: 333,
  away_team_id: -1,
  home_probability: 0.99,
  away_probability: 0.01,
  conf_game: true,
  home_logo_url: "/images/team_logos/troy.png",
};

describe("GameCard", () => {
  it("labels a non-Division I opponent and doesn't let it be picked", () => {
    const onSelect = jest.fn();
    render(<GameCard game={game} selectedWinner={undefined} onSelect={onSelect} isDark={false} />);

    const nonD1 = screen.getByTitle("Non-Division I opponent (can't be picked)");
    expect((nonD1 as HTMLButtonElement).disabled).toBe(true);
    expect(nonD1.textContent).toContain("Non-D1");
    fireEvent.click(nonD1);
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTitle("Troy"));
    expect(onSelect).toHaveBeenCalledWith(2171, 333);
  });
});
