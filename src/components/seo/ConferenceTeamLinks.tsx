// Server component (no "use client"): a conference's teams, each linked to
// its team page, for the notes under the conference pages
// (ConferencePageLinks). The tables link teams with click handlers, which
// search engines don't follow. Async: render it inside <Suspense>, so the
// (cached) team list never holds up the page; without the list it shows
// nothing.
import Link from "next/link";
import type { Sport } from "@/config/seasons";
import { conferenceSearchName } from "@/lib/conference-pages";
import { conferenceLabel, teamPagePath } from "@/lib/display-names";
import { getBasketballTeamsServer, getFootballTeamsServer } from "@/lib/server-api";

export default async function ConferenceTeamLinks({
  sport,
  conference,
  listClassName,
  linkClassName,
}: {
  sport: Sport;
  conference: string;
  listClassName: string;
  linkClassName: string;
}) {
  const response = await (sport === "basketball" ? getBasketballTeamsServer() : getFootballTeamsServer());
  const teams = (response?.data ?? [])
    .filter((team) => conferenceLabel(sport, team.conference) === conference)
    .map((team) => team.team_name)
    .sort((a, b) => a.localeCompare(b));
  if (teams.length === 0) return null;
  return (
    <>
      <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
        {conferenceSearchName(sport, conference)} teams
      </h2>
      <ul className={`mb-4 ${listClassName}`}>
        {teams.map((team) => (
          <li key={team}>
            <Link href={teamPagePath(sport, team)} prefetch={false} className={linkClassName}>
              {`${team} ${sport}`}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
