import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { TeamDataResponse, UpcomingGame } from "@/types/gamePreview";
import { useGameImpact } from "../hooks";
import { NextGameImpactInline } from "../sections/NextGameImpactInline";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

const GAME = { game_id: "g1", date_sort: "2026-12-29" } as UpcomingGame;
const team = (over = {}) =>
  ({ team_info: { team_name: "Duke", team_id: "7", conference: "Atlantic Coast", ...over } }) as TeamDataResponse;

function Panel({ game = GAME, teamData = team() }: { game?: UpcomingGame | null; teamData?: TeamDataResponse }) {
  const impact = useGameImpact(game, teamData);
  return (
    <>
      <NextGameImpactInline
        teamId="7"
        conference="Atlantic Coast"
        teamInfo={teamData.team_info}
        impact={impact}
        isConferenceGame
      />
      {impact.data && <p>loaded</p>}
    </>
  );
}

function show(ui: React.ReactElement) {
  return render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
}

const answer = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });

describe("game preview win/loss impact", () => {
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("stops the spinner when the calculator is busy, and tries again when asked", async () => {
    fetchMock.mockResolvedValueOnce(answer(503, { error: "busy" }));
    show(<Panel />);
    expect(screen.getByText("Calculating impact...")).toBeInTheDocument();

    const button = await screen.findByRole("button", { name: "Try again" });
    expect(screen.queryByText("Calculating impact...")).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    let finish: (value: unknown) => void = () => undefined;
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    fireEvent.click(button);
    expect(await screen.findByText("Calculating impact...")).toBeInTheDocument();

    finish(answer(200, { success: true, team_id: 7, game: null }));
    expect(await screen.findByText("loaded")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("asks for this game by its date", async () => {
    fetchMock.mockResolvedValue(answer(200, { success: true, team_id: 7, game: null }));
    show(<Panel />);
    await screen.findByText("loaded");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      conference: "Atlantic Coast",
      team_id: 7,
      game_date: "2026-12-29",
    });
  });

  it("waits, without asking, until the teams' data is the selected game's", async () => {
    show(<Panel game={null} />);
    expect(screen.getByText("Calculating impact...")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).not.toHaveBeenCalled());
  });

  it("doesn't spin for a team with no conference to ask about", () => {
    show(<Panel teamData={team({ conference: "" })} />);
    expect(screen.getByText(/isn't available right now/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
