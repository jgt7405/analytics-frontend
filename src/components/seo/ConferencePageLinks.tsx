// Server component (no "use client"): a short, server-rendered section between
// a conference page's tables and the footer (src/lib/conference-pages.ts).
// It gives each conference view text of its own and links the views to each
// other: the conference's other pages, its teams' pages and this page for
// every other conference. Without links, the views are reachable only from the sitemap.
// Styled like the what-if pages' "How it works" section.
import Link from "next/link";
import { Suspense } from "react";
import type { Sport } from "@/config/seasons";
import {
  conferenceHubPath,
  conferenceSnapshotPath,
  latestConferenceSnapshot,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";
import {
  conferenceLinkLabel,
  conferencePageConferences,
  conferencePageCopy,
  conferencePageLinkLabel,
  conferencePagePath,
  conferencePageSlugs,
  conferenceSearchName,
} from "@/lib/conference-pages";
import { whatIfConferencePath } from "@/lib/whatif-conferences";
import ConferenceTeamLinks from "./ConferenceTeamLinks";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Plain gray links in a wrapping row, no bullets: quiet like the rest of the
// page's notes.
const LIST = "m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0";
const LINK = "text-gray-600 underline dark:text-gray-300 hover:text-slate-900 dark:hover:text-white";

const SPORT_NAME: Record<Sport, string> = { basketball: "basketball", football: "football" };

export default function ConferencePageLinks({
  sport,
  slug,
  conference,
}: {
  sport: Sport;
  slug: string;
  /** The page's conference (?conf=), or null on the plain page. */
  conference: string | null;
}) {
  const others = conferencePageConferences(sport).filter((name) => name !== conference);
  const snapshot = conference ? latestConferenceSnapshot(sport, conference) : undefined;
  return (
    <section aria-label="Conference pages" className="container mx-auto px-4 pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        {conference && (
          <>
            <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
              {conferenceSearchName(sport, conference)} {SPORT_NAME[sport]} projections
            </h2>
            <p className="mb-2">{conferencePageCopy(sport, slug, conference).description}</p>
            <ul className={`mb-4 ${LIST}`}>
              {conferencePageSlugs(sport)
                .filter((other) => other !== slug)
                .map((other) => (
                  <li key={other}>
                    <Link href={conferencePagePath(sport, other, conference)} className={LINK}>
                      {conferenceSearchName(sport, conference)} {conferencePageLinkLabel(sport, other)}
                    </Link>
                  </li>
                ))}
              <li>
                <Link href={whatIfConferencePath(conference, sport)} className={LINK}>
                  {conferenceSearchName(sport, conference)} what-if scenarios
                </Link>
              </li>
              {snapshot && (
                <>
                  <li>
                    <Link href={conferenceHubPath(snapshot)} className={LINK}>
                      {conferenceSearchName(sport, snapshot.conference)} {SPORT_NAME[sport]} analysis
                    </Link>
                  </li>
                  <li>
                    <Link href={conferenceSnapshotPath(snapshot)} className={LINK}>
                      {snapshotLinkLabel(snapshot)}
                    </Link>
                  </li>
                </>
              )}
            </ul>
            <Suspense fallback={null}>
              <ConferenceTeamLinks sport={sport} conference={conference} listClassName={LIST} linkClassName={LINK} />
            </Suspense>
          </>
        )}
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          {conference ? "Other conferences" : `${capitalize(conferencePageLinkLabel(sport, slug))} by conference`}
        </h2>
        <ul className={LIST}>
          {others.map((name) => (
            <li key={name}>
              <Link href={conferencePagePath(sport, slug, name)} className={LINK}>
                {conferenceLinkLabel(sport, slug, name)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
