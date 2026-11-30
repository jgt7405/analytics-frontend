/**
 * @jest-environment node
 */
// Game preview metadata: played games' URLs are noindex (Search Console
// flagged them as soft 404s), real upcoming games get their own page, and a
// backend outage changes nothing.

jest.mock("server-only", () => ({}));
jest.mock("@/components/features/basketball/game-preview", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/seo/JsonLd", () => ({
  __esModule: true,
  default: () => null,
  ORGANIZATION: {},
  SITE_URL: "https://www.jthomanalytics.com",
}));
const upcoming = jest.fn();
jest.mock("@/lib/server-api", () => ({
  getBasketballUpcomingGamesServer: () => upcoming(),
}));

import { generateMetadata } from "../page";
import { easternToday } from "@/lib/game-preview-seo";

const GAME = {
  game_id: "4321",
  date_sort: easternToday(),
  home_team: "Dayton",
  away_team: "Nevada",
  home_team_conference: "Atlantic 10",
  away_team_conference: "Mountain West",
  home_win_prob: 0.62,
  away_win_prob: 0.38,
  location: "Home",
  is_conference_game: false,
};

function meta(game?: string) {
  return generateMetadata({ searchParams: Promise.resolve(game ? { game } : {}) });
}

beforeEach(() => upcoming.mockReset());

describe("game preview metadata", () => {
  it("gives an upcoming game its own indexable page", async () => {
    upcoming.mockResolvedValue({ games: [GAME] });
    const m = await meta("4321");
    expect(m.title).toContain("Nevada vs Dayton Prediction");
    expect(m.alternates?.canonical).toBe("/basketball/game-preview/?game=4321");
    expect(m.robots).not.toEqual(expect.objectContaining({ index: false }));
  });

  it("marks a game that is no longer upcoming noindex", async () => {
    upcoming.mockResolvedValue({ games: [GAME] });
    const m = await meta("1111");
    expect(m.robots).toEqual({ index: false, follow: true });
  });

  it("changes nothing when the backend can't be reached", async () => {
    upcoming.mockResolvedValue(null);
    const m = await meta("4321");
    expect(m.robots).not.toEqual(expect.objectContaining({ index: false }));
  });

  it("leaves the plain page indexable", async () => {
    const m = await meta();
    expect(upcoming).not.toHaveBeenCalled();
    expect(m.robots).not.toEqual(expect.objectContaining({ index: false }));
  });
});
