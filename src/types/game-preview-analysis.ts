// GET /basketball/game_preview/analysis: which games and teams visitors open
// on the game preview page (backend app/api/game_preview_analysis.py).
//
// A "view" is one game opened in one page view (opening it again in the same
// page view is not counted twice). A team's views count every view of a game
// it plays in. Team names are the stored names; times are ISO 8601 strings.

export interface GamePreviewAnalysisResponse {
  sport: "basketball";
  period: string;
  timezone: string;
  /** When the first game_preview event was recorded; null before tracking began. */
  tracking_since: string | null;
  summary: {
    views: number;
    visitors: number;
    games: number;
    teams: number;
    /** Game preview page views (any game or none) in the period. */
    page_views: number;
    page_visitors: number;
    latest_event: string | null;
  };
  daily: { date: string; views: number; visitors: number }[];
  teams: { team: string; views: number; visitors: number; games: number; conference: string | null }[];
  games: {
    /** The preview's ?game= id, e.g. 2026-12-09-byu-utah-state. */
    game: string;
    away: string;
    home: string;
    /** The game's date (YYYY-MM-DD), from the id. */
    date: string | null;
    views: number;
    visitors: number;
    latest: string | null;
  }[];
  recent: { occurred_at: string; game: string; away: string; home: string; date: string | null }[];
}
