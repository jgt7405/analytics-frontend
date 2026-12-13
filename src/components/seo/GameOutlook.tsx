// Server component (no "use client"): each team's numbers in plain text
// under the written prediction, for the ?game= the page opened with (src/app/
// basketball/game-preview/page.tsx renders it inside its own Suspense, so a
// slow backend streams it in late instead of holding up the page). Team
// pages' data and the nightly saved win/loss impact; a team whose data
// didn't load is left out, and the impact sentences wait for the night's
// precompute (it is never calculated for this text).

import { teamOutlookSentences } from "@/components/features/basketball/game-preview/narratives/outlook";
import { gamePreviewImpactDate } from "@/lib/game-preview-seo";
import { getGamePreviewImpactServer, getTeamDataServer } from "@/lib/server-api";
import type { UpcomingGame } from "@/types/gamePreview";

export default async function GameOutlook({ game }: { game: UpcomingGame }) {
  const date = gamePreviewImpactDate(game);
  const teams = [game.away_team, game.home_team];
  const [awayData, homeData, awayImpact, homeImpact] = await Promise.all([
    getTeamDataServer(game.away_team),
    getTeamDataServer(game.home_team),
    date ? getGamePreviewImpactServer(game.away_team, date) : undefined,
    date ? getGamePreviewImpactServer(game.home_team, date) : undefined,
  ]);
  const paragraphs = [
    teamOutlookSentences(teams[0], awayData?.team_info, awayImpact, game.is_conference_game),
    teamOutlookSentences(teams[1], homeData?.team_info, homeImpact, game.is_conference_game),
  ].filter((sentences) => sentences.length > 0);
  if (paragraphs.length === 0) return null;
  return (
    <>
      <h3 className="mb-1 mt-3 font-semibold text-slate-700 dark:text-slate-300">
        What this game means
      </h3>
      {paragraphs.map((sentences) => (
        <p key={sentences[0]} className="mb-2">
          {sentences.join(" ")}
        </p>
      ))}
    </>
  );
}
