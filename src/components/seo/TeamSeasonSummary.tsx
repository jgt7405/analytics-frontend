// Server component (no "use client"): a team's season outlook in a few
// sentences below its team page (src/lib/team-summary.ts), with links to its
// conference's pages. Styled like the notes under the what-if and conference
// pages. Current-season team pages only; archives are noindex.
// Async: it fetches the conference's standings projection itself, so the
// team page streams without waiting for it (render it inside <Suspense>).
import Link from "next/link";
import type { Sport } from "@/config/seasons";
import {
  conferenceHubPath,
  conferenceSnapshotPath,
  latestConferenceSnapshot,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";
import { sportPagePath } from "@/config/sports";
import {
  conferencePageConferences,
  conferencePageLinkLabel,
  conferencePagePath,
  conferenceSearchName,
} from "@/lib/conference-pages";
import { gamePreviewPath, matchupName, teamPreviewGame } from "@/lib/game-preview-seo";
import {
  getBasketballUpcomingGamesServer,
  getFootballStandingsServer,
  getStandingsServer,
} from "@/lib/server-api";
import {
  type SummaryGame,
  type SummaryStanding,
  type SummaryTeamInfo,
  settledPlace,
  teamSummarySentences,
} from "@/lib/team-summary";
import { whatIfConferencePath } from "@/lib/whatif-conferences";

const SPORT_TITLE: Record<Sport, string> = { basketball: "Basketball", football: "Football" };

const LINK = "text-gray-600 underline hover:text-slate-900 dark:text-gray-300 dark:hover:text-white";

/** The team's row of its conference's standings projection, or null when
 *  the backend didn't answer. */
async function teamStanding(sport: Sport, team: string, conference: string): Promise<SummaryStanding | null> {
  const rows: {
    team_name: string;
    avg_standing?: number | null;
    standings_distribution?: Record<string, number> | null;
    projected_conf_wins?: number | null;
  }[] =
    sport === "basketball"
      ? ((await getStandingsServer(conference))?.data ?? []).map((t) => ({
          team_name: t.team_name,
          avg_standing: t.avg_standing,
          standings_distribution: t.standings_distribution,
          projected_conf_wins: t.avg_projected_conf_wins,
        }))
      : ((await getFootballStandingsServer(conference))?.data ?? []).map((t) => ({
          team_name: t.team_name,
          avg_standing: t.avg_standing,
          standings_distribution: t.standings_distribution,
          projected_conf_wins: t.conf_wins_proj,
        }));
  const row = rows.find((t) => t.team_name === team);
  if (!row) return null;
  const place = settledPlace(row.standings_distribution);
  const settledPlaceTeams =
    place === null ? undefined : rows.filter((t) => settledPlace(t.standings_distribution) === place).length;
  return { ...row, settled_place_teams: settledPlaceTeams };
}

export default async function TeamSeasonSummary({
  sport,
  info,
  schedule,
}: {
  sport: Sport;
  info: SummaryTeamInfo;
  schedule: readonly SummaryGame[];
}) {
  const conferenceName = conferenceSearchName(sport, info.conference);
  const [standing, previewGame] = await Promise.all([
    teamStanding(sport, info.team_name, info.conference),
    sport === "basketball"
      ? getBasketballUpcomingGamesServer().then((r) => teamPreviewGame(r?.games, info.team_name))
      : null,
  ]);
  const sentences = teamSummarySentences(sport, info, schedule, conferenceName, standing);
  if (sentences.length === 0) return null;
  const hasConferencePages = conferencePageConferences(sport).includes(info.conference);
  const snapshot = latestConferenceSnapshot(sport, info.conference);
  const links: { href: string; label: string }[] = [
    // The next game's preview (basketball): previews are otherwise linked
    // only from the sitemap and a browser-drawn chart.
    ...(previewGame
      ? [{ href: gamePreviewPath(previewGame.game_id), label: `${matchupName(previewGame)} prediction` }]
      : []),
    ...(hasConferencePages
      ? [
          {
            href: conferencePagePath(sport, "standings", info.conference),
            label: `${conferenceName} ${conferencePageLinkLabel(sport, "standings")}`,
          },
          { href: whatIfConferencePath(info.conference, sport), label: `${conferenceName} what-if scenarios` },
        ]
      : []),
    ...(snapshot ? [
          { href: conferenceHubPath(snapshot), label: `${conferenceName} ${sport} analysis` },
          { href: conferenceSnapshotPath(snapshot), label: snapshotLinkLabel(snapshot) },
        ] : []),
    sport === "basketball"
      ? { href: sportPagePath(sport, "home"), label: "NCAA tournament projections" }
      : { href: sportPagePath(sport, "home"), label: "CFP projections" },
  ];
  return (
    <section aria-label="Season outlook" className="container mx-auto px-4 pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          {`${info.team_name} ${SPORT_TITLE[sport]} Season Outlook`}
        </h2>
        <p className="mb-2">{sentences.join(" ")}</p>
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={LINK}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
