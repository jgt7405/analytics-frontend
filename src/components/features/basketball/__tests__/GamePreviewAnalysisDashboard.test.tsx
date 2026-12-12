import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import GamePreviewAnalysisDashboard from "../GamePreviewAnalysisDashboard";
import type { GamePreviewAnalysisResponse } from "@/types/game-preview-analysis";

const data: GamePreviewAnalysisResponse = {
  sport: "basketball",
  period: "30",
  timezone: "America/Chicago",
  tracking_since: "2026-12-10T10:00:00+00:00",
  summary: { views: 3, visitors: 2, games: 2, teams: 4, page_views: 6, page_visitors: 4, latest_event: null },
  daily: [{ date: "2026-12-10", views: 3, visitors: 2 }],
  teams: [
    { team: "BYU", views: 2, visitors: 2, games: 1, conference: "Big 12" },
    { team: "Utah State", views: 2, visitors: 2, games: 1, conference: "Pac-12" },
  ],
  games: [
    { game: "2026-12-09-byu-utah-state", away: "Utah State", home: "BYU", date: "2026-12-09", views: 2, visitors: 2, latest: null },
    { game: "2026-12-12-minnesota-smu", away: "Minnesota", home: "SMU", neutral: true, date: "2026-12-12", views: 1, visitors: 1, latest: null },
  ],
  recent: [{ occurred_at: "2026-12-10T10:00:00+00", game: "2026-12-09-byu-utah-state", away: "Utah State", home: "BYU", date: "2026-12-09" }],
};

jest.mock("@/hooks/useGamePreviewAnalysis", () => ({
  useGamePreviewAnalysis: () => ({ data, isLoading: false, error: null }),
}));
jest.mock("@/components/layout/PageLayoutWrapper", () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

describe("GamePreviewAnalysisDashboard", () => {
  it("links every team to its team page and every game to its preview", () => {
    render(<GamePreviewAnalysisDashboard />);
    // Next adds the trailing slash (trailingSlash: true) only in the app, not in Jest.
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href")?.replace(/\/(\?|$)/, "$1"));
    expect(hrefs).toContain("/basketball/team/BYU");
    expect(hrefs).toContain("/basketball/team/Utah%20State");
    expect(hrefs).toContain("/basketball/game-preview?game=2026-12-09-byu-utah-state");
    expect(screen.getAllByText("Dec 9").length).toBeGreaterThan(0);
  });

  it("says 'vs' for a neutral-site game and 'at' otherwise", () => {
    const { container } = render(<GamePreviewAnalysisDashboard />);
    const text = container.textContent?.replace(/\s+/g, " ") ?? "";
    expect(text).toContain("Minnesota vs SMU");
    expect(text).toContain("Utah State at BYU");
  });
});
