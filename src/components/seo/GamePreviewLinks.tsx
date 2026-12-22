// Server component (no "use client"): where to go after a game's preview.
// Many visitors land on a preview from search and leave from it, and the
// previews linked only to the two team pages. Shown under the written
// prediction of the game the page opened with
// (src/app/basketball/game-preview/page.tsx).
import Link from "next/link";
import type { ReactNode } from "react";
import {
  conferenceSnapshotPath,
  latestConferenceSnapshot,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";
import {
  conferencePageConferences,
  conferencePageLinkLabel,
  conferencePagePath,
  conferenceSearchName,
} from "@/lib/conference-pages";
import { conferenceLabel } from "@/lib/display-names";
import { gameDate, gamePreviewPath, matchupName, relatedPreviewGames } from "@/lib/game-preview-seo";
import { whatIfConferencePath } from "@/lib/whatif-conferences";
import type { UpcomingGame } from "@/types/gamePreview";

const PILL =
  "inline-block rounded-full px-3 py-1.5 font-semibold text-slate-700 no-underline ring-1 ring-inset ring-slate-300 hover:text-[#007F98] hover:ring-[#007F98] dark:text-slate-200 dark:ring-slate-600 dark:hover:text-[#41B8D5]";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3 className="mb-2 mt-4 font-semibold text-slate-700 dark:text-slate-300">{title}</h3>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{children}</ul>
    </>
  );
}

function PreviewLink({ game, dated }: { game: UpcomingGame; dated?: boolean }) {
  const date = dated ? gameDate(game.date_sort) : null;
  return (
    <li>
      {/* scroll={false}: same page, new ?game= (see UpcomingGameList). */}
      <Link href={gamePreviewPath(game.game_id)} scroll={false} prefetch={false} className={PILL}>
        {matchupName(game)}
        {date && ` (${date.short})`}
      </Link>
    </li>
  );
}

export default function GamePreviewLinks({ game, games }: { game: UpcomingGame; games: UpcomingGame[] }) {
  const { next, sameDay } = relatedPreviewGames(games, game);
  const conferences = [...new Set([game.away_team_conference, game.home_team_conference])]
    .map((name) => conferenceLabel("basketball", name))
    .filter((name) => conferencePageConferences("basketball").includes(name));
  return (
    <nav aria-label="More after this game" className="mt-6">
      <h2 className="m-0 text-base font-bold text-slate-700 dark:text-slate-300">Keep exploring</h2>
      {next.length > 0 && (
        <Group title="Next up for these teams">
          {next.map((g) => (
            <PreviewLink key={g.game_id} game={g} dated />
          ))}
        </Group>
      )}
      {conferences.length > 0 && (
        <Group title="Conference races">
          {conferences.flatMap((conference) => {
            const name = conferenceSearchName("basketball", conference);
            const snapshot = latestConferenceSnapshot("basketball", conference);
            return [
              { href: conferencePagePath("basketball", "standings", conference), label: `${name} ${conferencePageLinkLabel("basketball", "standings")}` },
              { href: whatIfConferencePath(conference, "basketball"), label: `${name} what-if scenarios` },
              ...(snapshot ? [{ href: conferenceSnapshotPath(snapshot), label: snapshotLinkLabel(snapshot) }] : []),
            ].map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={PILL}>
                  {label}
                </Link>
              </li>
            ));
          })}
        </Group>
      )}
      {sameDay.length > 0 && (
        <Group title="More games that day">
          {sameDay.map((g) => (
            <PreviewLink key={g.game_id} game={g} />
          ))}
        </Group>
      )}
    </nav>
  );
}
