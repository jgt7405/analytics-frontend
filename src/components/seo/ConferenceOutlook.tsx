// Server component (no "use client"): a basketball conference's current
// projections in plain text on its what-if page, each team linked to its page
// (src/lib/conference-outlook.ts). Styled like the page's other notes.
import Link from "next/link";
import { conferenceOutlookLines } from "@/lib/conference-outlook";
import { teamPagePath } from "@/lib/display-names";
import { getStandingsServer } from "@/lib/server-api";
import { basketballConferenceSearchName } from "@/lib/whatif-conferences";

export default async function ConferenceOutlook({ conference }: { conference: string }) {
  const standings = await getStandingsServer(conference);
  const lines = conferenceOutlookLines(standings?.data);
  if (lines.length === 0) return null;
  const name = basketballConferenceSearchName(conference);
  return (
    <>
      <h2 className="mb-2 mt-4 text-base font-bold text-slate-700 dark:text-slate-300">
        {name} Standings Projections
      </h2>
      <p className="mb-2">
        Where each {name} team is projected to finish before any picks, from 1,000 simulated
        seasons using a composite of college basketball ratings, updated daily: projected
        conference wins, the chance of finishing first (outright or tied) and the average finish
        with {name} tiebreakers applied, which is how conference tournament seeds are set.
      </p>
      <ol className="list-decimal pl-5">
        {lines.map((line) => (
          <li key={line.team}>
            <Link href={teamPagePath("basketball", line.team)} className="underline">
              {line.team}
            </Link>
            : {line.text}
          </li>
        ))}
      </ol>
    </>
  );
}
