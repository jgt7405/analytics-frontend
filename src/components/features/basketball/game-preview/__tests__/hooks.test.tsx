import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { MAX_URL_WRITES, useGameInUrl } from "../hooks";

// useSearchParams follows the address bar, as Next's does after
// history.replaceState.
jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

jest.mock("@/lib/logger", () => ({
  logger: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

interface Game {
  game_id: string;
}

const GAMES: Game[] = [{ game_id: "g1" }, { game_id: "g2" }];

function useHarness(initialGames: Game[]) {
  const [games, setGames] = useState(initialGames);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  useGameInUrl(games, selectedGame, setSelectedGame);
  return { selectedGame, setSelectedGame, setGames };
}

describe("useGameInUrl", () => {
  let replaceState: jest.SpyInstance;

  beforeEach(() => {
    window.history.replaceState({}, "", "/basketball/game-preview/");
    replaceState = jest.spyOn(window.history, "replaceState");
  });

  afterEach(() => {
    replaceState.mockRestore();
  });

  function setUrl(search: string) {
    window.history.replaceState({}, "", `/basketball/game-preview/${search}`);
    replaceState.mockClear();
  }

  it("selects the game named in the URL once the games load, without dropping ?game=", () => {
    setUrl("?game=g2");
    const { result } = renderHook(() => useHarness([]));
    expect(result.current.selectedGame).toBeNull();

    act(() => result.current.setGames(GAMES));

    expect(result.current.selectedGame).toEqual({ game_id: "g2" });
    expect(window.location.search).toBe("?game=g2");
    for (const [, , url] of replaceState.mock.calls) {
      expect(String(url)).toContain("game=g2");
    }
  });

  it("lets the user clear the selection after a restore", () => {
    setUrl("?game=g2");
    const { result } = renderHook(() => useHarness(GAMES));
    expect(result.current.selectedGame).toEqual({ game_id: "g2" });

    act(() => result.current.setSelectedGame(null));

    expect(result.current.selectedGame).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("writes a chosen game to the URL", () => {
    const { result } = renderHook(() => useHarness(GAMES));

    act(() => result.current.setSelectedGame({ game_id: "g1" }));

    expect(window.location.search).toBe("?game=g1");
  });

  it("drops a ?game= that matches no upcoming game", () => {
    setUrl("?game=old");
    const { result } = renderHook(() => useHarness(GAMES));

    expect(result.current.selectedGame).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("selects a game linked from the page after the first restore", () => {
    setUrl("?game=g1");
    const { result, rerender } = renderHook(() => useHarness(GAMES));
    expect(result.current.selectedGame).toEqual({ game_id: "g1" });

    // A <Link> to another game is a client-side navigation: same component.
    act(() => setUrl("?game=g2"));
    rerender();

    expect(result.current.selectedGame).toEqual({ game_id: "g2" });
    expect(window.location.search).toBe("?game=g2");
  });

  it("selects a linked game when none was selected", () => {
    const { result, rerender } = renderHook(() => useHarness(GAMES));
    expect(result.current.selectedGame).toBeNull();

    act(() => setUrl("?game=g1"));
    rerender();

    expect(result.current.selectedGame).toEqual({ game_id: "g1" });
    expect(window.location.search).toBe("?game=g1");
  });

  it("clears the selection on a link to the plain page", () => {
    setUrl("?game=g1");
    const { result, rerender } = renderHook(() => useHarness(GAMES));

    act(() => setUrl(""));
    rerender();

    expect(result.current.selectedGame).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("keeps other query parameters", () => {
    setUrl("?conf=ACC&game=g1");
    const { result } = renderHook(() => useHarness(GAMES));

    act(() => result.current.setSelectedGame({ game_id: "g2" }));

    expect(window.location.search).toBe("?conf=ACC&game=g2");
  });

  it("stops writing the URL after a burst of writes", () => {
    const { result, rerender } = renderHook(() => useHarness(GAMES));
    replaceState.mockClear();

    for (let i = 0; i < MAX_URL_WRITES + 10; i += 1) {
      act(() => result.current.setSelectedGame(GAMES[i % 2]));
      // Next's router catches up with the write before the next pick; until
      // then the hook would read the previous ?game= as a link to it.
      rerender();
    }

    expect(replaceState).toHaveBeenCalledTimes(MAX_URL_WRITES);
  });

  it("keeps the page when the browser refuses the write", () => {
    const { result } = renderHook(() => useHarness(GAMES));
    replaceState.mockImplementation(() => {
      throw new DOMException("Attempt to use history.replaceState() more than 100 times per 10 seconds", "SecurityError");
    });

    act(() => result.current.setSelectedGame({ game_id: "g1" }));

    expect(result.current.selectedGame).toEqual({ game_id: "g1" });
  });
});
