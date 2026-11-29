/**
 * Which layout the football What-If page uses (docs/football-whatif-formats.md).
 * - "regular-season": conference picker defaults to Big 12; the results card
 *   shows the chance to PLAY IN the conference title game, then the CFP.
 *   This was the only format until 2026-11-29 (git tag
 *   football-whatif-regular-season-format).
 * - "conference-title-games": once every remaining game is a title game.
 *   Defaults to All Conferences (the nav's What If link then carries no
 *   ?conf=); the card shows the CFP, then CFP seeding, then winning the
 *   conference title.
 * Switch back to "regular-season" when the next season starts.
 */
export const FOOTBALL_WHATIF_FORMAT: "regular-season" | "conference-title-games" =
  "conference-title-games";
