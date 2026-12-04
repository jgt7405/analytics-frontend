// Server component (no "use client"): a team's season outlook in a few
// sentences below its team page (src/lib/team-summary.ts), with links to its
// conference's pages. Styled like the notes under the what-if and conference
// pages. Current-season team pages only; archives are noindex.
import Link from "next/link";
import type { Sport } from "@/config/seasons";
import { sportPagePath } from "@/config/sports";
import {
  conferencePageConferences,
  conferencePageLinkLabel,
  conferencePagePath,
  conferenceSearchName,
} from "@/lib/conference-pages";
import { type SummaryGame, type SummaryTeamInfo, teamSummarySentences } from "@/lib/team-summary";
import { whatIfConferencePath } from "@/lib/whatif-conferences";

const LINK = "text-gray-600 underline hover:text-slate-900 dark:text-gray-300 dark:hover:text-white";

export default function TeamSeasonSummary({
  sport,
  info,
  schedule,
}: {
  sport: Sport;
  info: SummaryTeamInfo;
  schedule: readonly SummaryGame[];
}) {
  const conferenceName = conferenceSearchName(sport, info.conference);
  const sentences = teamSummarySentences(sport, info, schedule, conferenceName);
  if (sentences.length === 0) return null;
  const hasConferencePages = conferencePageConferences(sport).includes(info.conference);
  const links: { href: string; label: string }[] = [
    ...(hasConferencePages
      ? [
          {
            href: conferencePagePath(sport, "standings", info.conference),
            label: `${conferenceName} ${conferencePageLinkLabel(sport, "standings")}`,
          },
          { href: whatIfConferencePath(info.conference, sport), label: `${conferenceName} what-if scenarios` },
        ]
      : []),
    sport === "basketball"
      ? { href: sportPagePath(sport, "home"), label: "NCAA tournament projections" }
      : { href: sportPagePath(sport, "home"), label: "CFP projections" },
  ];
  return (
    <section aria-label="Season outlook" className="container mx-auto px-4 pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          {info.team_name} {sport} season outlook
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
