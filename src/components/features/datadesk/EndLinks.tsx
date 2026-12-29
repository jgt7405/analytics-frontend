// The link groups that close a DataDesk article and a conference's page.

import Link from "next/link";
import type { ReactNode } from "react";
import type { ConferenceSnapshot } from "@/content/datadesk/types";
import { conferencePagePath } from "@/lib/conference-pages";
import { teamPagePath } from "@/lib/display-names";

const pillClass = "rounded-full bg-white px-3.5 no-underline ring-1 ring-inset ring-slate-200 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:ring-[#007F98] hover:text-[#007F98] dark:ring-slate-700 dark:bg-slate-900 dark:text-slate-200";
const labelClass = "text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400";

const LIVE_PAGES: readonly [label: string, slug: string][] = [
  ["Wins", "wins"],
  ["Standings", "standings"],
  ["CWV", "cwv"],
  ["Schedule", "schedule"],
  ["TWV", "twv"],
  ["Conf Tourney", "conf-tourney"],
  ["Seed", "seed"],
  ["NCAA Tourney", "ncaa-tourney"],
];

export function LinkGroup({
  label,
  links,
  prefetch,
}: {
  label: ReactNode;
  links: { href: string; label: string }[];
  /** false for long lists, which would fetch every page as they scroll in. */
  prefetch?: false;
}) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} prefetch={prefetch} className={pillClass}>
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** The conference's live pages and its teams' pages. */
export function ConferenceLinks({ snapshot }: { snapshot: ConferenceSnapshot }) {
  const { sport, conference, teams } = snapshot;
  return (
    <>
      <LinkGroup
        label={<>Today&apos;s {conference} numbers</>}
        links={LIVE_PAGES.map(([label, slug]) => ({ href: conferencePagePath(sport, slug, conference), label }))}
      />
      <LinkGroup
        label={`${conference} team pages`}
        links={teams.map((team) => ({ href: teamPagePath(sport, team), label: team }))}
        prefetch={false}
      />
    </>
  );
}
