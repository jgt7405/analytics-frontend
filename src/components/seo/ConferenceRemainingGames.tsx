// Server component (no "use client"): a basketball conference's upcoming
// conference games in plain text on its what-if page, below the standings
// projections (ConferenceOutlook). Teams link to their pages; games in the
// next PREVIEW_DAYS (14) days also link to their preview (src/lib/conference-games.ts).
import Link from "next/link";
import { conferenceGameLists, type ConferenceGameLine } from "@/lib/conference-games";
import { teamPagePath } from "@/lib/display-names";
import { gamePreviewPath } from "@/lib/game-preview-seo";
import { getBasketballConferenceGamesServer } from "@/lib/server-api";
import { basketballConferenceSearchName } from "@/lib/whatif-conferences";

function Team({ name }: { name: string }) {
  return (
    <Link href={teamPagePath("basketball", name)} className="underline">
      {name}
    </Link>
  );
}

function GameItem({ game }: { game: ConferenceGameLine }) {
  return (
    <li>
      {game.dateLabel}: <Team name={game.away} /> {game.neutral ? "vs." : "at"}{" "}
      <Team name={game.home} />
      {game.neutral ? " (neutral site)" : ""}, {game.favorite} {game.favoritePct}% to win
      {game.hasPreview && (
        <>
          {" "}
          (
          <Link href={gamePreviewPath(game.gameId)} className="underline">
            preview
          </Link>
          )
        </>
      )}
    </li>
  );
}

const MAX_CONFERENCE_GAMES = 400;

const HEADING = "mb-2 mt-4 text-base font-bold text-slate-700 dark:text-slate-300";

export default async function ConferenceRemainingGames({ conference }: { conference: string }) {
  const response = await getBasketballConferenceGamesServer(conference);
  // A backend without the ?conference= filter answers with every game in the
  // country (~4,000); a conference has at most ~200 left. Show nothing then.
  if ((response?.games?.length ?? 0) > MAX_CONFERENCE_GAMES) return null;
  const { remaining, next, tossUps } = conferenceGameLists(response?.games);
  if (next.length === 0) return null;
  const name = basketballConferenceSearchName(conference);
  return (
    <>
      <h2 className={HEADING}>Upcoming {name} Games</h2>
      <p className="mb-2">
        {remaining} conference {remaining === 1 ? "game remains" : "games remain"} in the {name}.
        The next ones are below, with each favorite&apos;s chance to win from the same ratings the
        simulator uses. Pick any of them above to see how the standings and seeds change.
      </p>
      <ul className="list-disc pl-5">
        {next.map((game) => (
          <GameItem key={game.gameId} game={game} />
        ))}
      </ul>
      {tossUps.length > 0 && (
        <>
          <h3 className="mb-2 mt-3 text-sm font-bold text-slate-700 dark:text-slate-300">
            Closest {name} games still to come
          </h3>
          <ul className="list-disc pl-5">
            {tossUps.map((game) => (
              <GameItem key={game.gameId} game={game} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
