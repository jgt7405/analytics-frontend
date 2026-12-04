// Server component (no "use client"): the CFP odds page's contenders in plain
// text between its table and the footer (src/lib/cfp-odds-summary.ts), with
// links to each team's page and to the projected field and simulator. Styled
// like the other notes below pages (src/components/seo/ConferencePageLinks.tsx).
import Link from "next/link";
import { cfpOddsLines } from "@/lib/cfp-odds-summary";
import { teamPagePath } from "@/lib/display-names";
import type { FootballCFPApiResponse } from "@/types/football";

const LINK = "text-gray-600 underline hover:text-slate-900 dark:text-gray-300 dark:hover:text-white";

export default function CfpOddsSummary({ data }: { data: FootballCFPApiResponse | undefined }) {
  const lines = cfpOddsLines(data?.data);
  if (lines.length === 0) return null;
  return (
    <section aria-label="College Football Playoff odds" className="container mx-auto px-4 pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          College Football Playoff Odds
        </h2>
        <p className="mb-2">
          Each contender&apos;s chance of making the 12-team College Football Playoff and winning the
          national championship, from 1,000 simulated seasons using a composite of college football
          rating models. Updated daily.
        </p>
        <ol className="mb-2 list-decimal pl-5">
          {lines.map((line) => (
            <li key={line.team}>
              <Link href={teamPagePath("football", line.team)} className={LINK}>
                {line.team}
              </Link>
              : {line.text}
            </li>
          ))}
        </ol>
        <p>
          The projected playoff field and bracket are on the{" "}
          <Link href="/football/home/" className={LINK}>
            CFP projections
          </Link>{" "}
          page. To see how results change these odds, pick winners in the{" "}
          <Link href="/football/whatif/" className={LINK}>
            CFP simulator
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
