import type { Metadata } from "next";
import Link from "next/link";
import ConferenceTwvChart, { conferenceTwvScale } from "@/components/features/datadesk/ConferenceTwvChart";
import SeasonComparisonChart from "@/components/features/datadesk/SeasonComparisonChart";
import TwvTargetsChart from "@/components/features/datadesk/TwvTargetsChart";
import VenueGapChart from "@/components/features/datadesk/VenueGapChart";
import VenueWinProbabilityChart from "@/components/features/datadesk/VenueWinProbabilityChart";
import { formatSnapshotDate } from "@/components/features/datadesk/format";
import Footer from "@/components/layout/Footer";
import { SEASONS } from "@/config/seasons";
import { DATADESK_PATH } from "@/content/datadesk/conference-snapshots";
import conferenceTwv2025 from "@/content/datadesk/schedule-analysis/conference-twv-2025-26.json";
import ratings2025 from "@/content/datadesk/schedule-analysis/ratings-2025-26.json";
import type { RatedTeam } from "@/content/datadesk/schedule-analysis/win-probability";
import { conferenceLogoPath, teamLabel } from "@/lib/display-names";
import {
  getBasketballCompositeRatingsServer,
  getBasketballConfTwvRangeServer,
  getBasketballTwvNeededServer,
} from "@/lib/server-api";

// A series of schedule analyses, one numbered section each. Not linked from
// the site or listed in the sitemap yet, and noindex until it is.

// Same lifetime as the current ratings (CACHE_POLICIES.currentStandings).
export const revalidate = 300;

const PATH = `${DATADESK_PATH}schedule_analysis/`;
const TITLE = "College Basketball Schedule Analysis: Home, Neutral and Away";
const DESCRIPTION =
  "How much game location matters: the chance that the 50th-rated college basketball team beats every opponent at home, on a neutral floor and away.";
const BASE_RANK = 50;
const LAST_SEASON = "2025-26";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: false, follow: true },
};

// The season's final ratings, from kenpom_rankings_archive. Nothing earlier
// than 2025-26 was archived.
const lastSeasonTeams: RatedTeam[] = ratings2025.map(([team, rating]) => [
  teamLabel("basketball", team as string, LAST_SEASON),
  rating as number,
]);

const cardClass =
  "mt-6 rounded-2xl bg-white px-4 py-5 ring-1 ring-inset ring-slate-200 md:px-7 md:py-6 dark:bg-slate-900 dark:ring-slate-700";
const sectionHeadingClass =
  "m-0 text-2xl font-extrabold tracking-tight text-[#071D43] md:text-3xl dark:text-white";
const seasonHeadingClass = "m-0 text-xl font-bold tracking-[-0.015em] text-[#071D43] md:text-2xl dark:text-white";
const noteClass = "mb-4 mt-1 font-sans text-sm text-slate-600 dark:text-slate-300";

export default async function ScheduleAnalysisPage() {
  const [current, twvNeeded, confTwv] = await Promise.all([
    getBasketballCompositeRatingsServer(),
    getBasketballTwvNeededServer(),
    getBasketballConfTwvRangeServer(),
  ]);
  const currentTeams: RatedTeam[] = (current?.teams ?? []).flatMap((team) =>
    team.combo_rating === null ? [] : [[team.team_name, team.combo_rating] as const],
  );
  const currentConferences = (confTwv?.conferences ?? []).map((row) => ({
    ...row,
    logo: conferenceLogoPath(row.conference),
  }));
  // One scale for both seasons, so the charts compare by eye.
  const confScale = conferenceTwvScale([...currentConferences, ...conferenceTwv2025]);
  const currentSeason = SEASONS.basketball.current;

  return (
    <>
      <div className="mx-auto w-full max-w-[1000px] px-4 pb-20 pt-10 text-slate-800 md:px-8 dark:text-slate-200">
        <p className="m-0 font-sans text-sm font-semibold">
          <Link href={DATADESK_PATH} className="text-[#007F98] no-underline hover:underline dark:text-[#41B8D5]">
            DataDesk
          </Link>
        </p>
        <h1 className="m-0 mt-1 text-[2rem] font-extrabold leading-tight tracking-[-0.035em] text-[#071D43] md:text-5xl dark:text-white">
          Schedule Analysis
        </h1>

        <section aria-labelledby="venue" className="mt-10">
          <h2 id="venue" className={sectionHeadingClass}>
            Home vs. neutral vs. away
          </h2>
          <p className="mb-0 mt-3 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
            The chance that the {BASE_RANK}th-rated team beats each opponent, from the best team on the left to the
            worst on the right. Against an equal team it wins 62% of the time at home, 50% on a neutral floor and 38%
            away.
          </p>

          <div className={cardClass}>
            <h3 className={seasonHeadingClass}>This season ({currentSeason})</h3>
            {currentTeams.length >= BASE_RANK ? (
              <>
                <p className={noteClass}>
                  Current composite ratings
                  {current?.last_updated ? `, updated ${formatSnapshotDate(current.last_updated)}` : ""}
                </p>
                <VenueWinProbabilityChart teams={currentTeams} baseRank={BASE_RANK} season={currentSeason} />
              </>
            ) : (
              <p className={noteClass}>This season&apos;s ratings couldn&apos;t be loaded. Try again in a few minutes.</p>
            )}
          </div>

          <div className={cardClass}>
            <h3 className={seasonHeadingClass}>Last season ({LAST_SEASON})</h3>
            <p className={noteClass}>Final composite ratings</p>
            <VenueWinProbabilityChart teams={lastSeasonTeams} baseRank={BASE_RANK} season={LAST_SEASON} />
          </div>
        </section>

        {currentTeams.length >= BASE_RANK && (
          <section aria-labelledby="year-to-year" className="mt-16">
            <h2 id="year-to-year" className={sectionHeadingClass}>
              How much does it change from year to year?
            </h2>
            <p className="mb-0 mt-3 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
              The same matchups in both seasons: No. {BASE_RANK} against No. 1, No. 10 and so on. Where the lines
              overlap, a team at that rank was equally hard to beat in both.
            </p>
            <div className={cardClass}>
              <SeasonComparisonChart
                current={{ season: currentSeason, teams: currentTeams }}
                previous={{ season: LAST_SEASON, teams: lastSeasonTeams }}
                baseRank={BASE_RANK}
              />
            </div>
            <p className="mb-0 mt-4 max-w-[70ch] font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              This season&apos;s ratings are still moving and last season&apos;s are final, so the gaps can grow
              or shrink through March.
            </p>
          </section>
        )}

        <section aria-labelledby="location-value" className="mt-16">
          <h2 id="location-value" className={sectionHeadingClass}>
            How much is the location worth?
          </h2>
          <p className="mb-0 mt-3 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
            The difference in No. {BASE_RANK}&apos;s chance to win between each pair of locations, in percentage points.
            Location matters most against an equal team, where home instead of away is worth 24 points. Against better
            teams, most of that comes from home over neutral; against worse teams, from neutral over away.
          </p>
          {currentTeams.length >= BASE_RANK && (
            <div className={cardClass}>
              <h3 className={seasonHeadingClass}>This season ({currentSeason})</h3>
              <p className={noteClass}>Percentage points gained from the better location</p>
              <VenueGapChart teams={currentTeams} baseRank={BASE_RANK} season={currentSeason} />
            </div>
          )}
          <div className={cardClass}>
            <h3 className={seasonHeadingClass}>Last season ({LAST_SEASON})</h3>
            <p className={noteClass}>Percentage points gained from the better location</p>
            <VenueGapChart teams={lastSeasonTeams} baseRank={BASE_RANK} season={LAST_SEASON} />
          </div>
        </section>

        <section aria-labelledby="twv-needed" className="mt-16">
          <h2 id="twv-needed" className={sectionHeadingClass}>
            What TWV does it take?
          </h2>
          <p className="mb-0 mt-3 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
            TWV (True Win Value) is a team&apos;s wins minus the wins the 50th-rated team would expect against the same
            schedule. Here is the lowest TWV that still got each seed: the range over this season&apos;s simulations, next
            to the team that really did it last season.
          </p>
          <div className={cardClass}>
            {twvNeeded?.lines?.length ? (
              <TwvTargetsChart data={twvNeeded} currentSeason={currentSeason} previousSeason={LAST_SEASON} />
            ) : (
              <p className={noteClass}>This season&apos;s simulations couldn&apos;t be loaded. Try again in a few minutes.</p>
            )}
          </div>
          <p className="mb-0 mt-4 max-w-[70ch] font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            TWV counts games through the conference tournaments. This season&apos;s seeds come from our model, which
            weighs TWV and rating; last season&apos;s are the selection committee&apos;s. The field grew from 68 teams to
            76 this season.
          </p>
        </section>

        <section aria-labelledby="conference-twv" className="mt-16">
          <h2 id="conference-twv" className={sectionHeadingClass}>
            How much TWV can each conference offer?
          </h2>
          <p className="mb-0 mt-3 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
            The TWV a team can take from its conference games alone: the lowest if it loses them all, the highest if it
            wins them all, and where it ends up by going .500. The box covers every team in the conference at .500,
            since schedules differ, and the line in it is the median team.
          </p>
          <div className={cardClass}>
            <h3 className={seasonHeadingClass}>This season ({currentSeason})</h3>
            {currentConferences.length > 0 ? (
              <>
                <p className={noteClass}>Full conference schedules, current composite ratings</p>
                <ConferenceTwvChart rows={currentConferences} scale={confScale} />
              </>
            ) : (
              <p className={noteClass}>This season&apos;s schedules couldn&apos;t be loaded. Try again in a few minutes.</p>
            )}
          </div>
          <div className={cardClass}>
            <h3 className={seasonHeadingClass}>Last season ({LAST_SEASON})</h3>
            <p className={noteClass}>Full conference schedules, final composite ratings</p>
            <ConferenceTwvChart rows={conferenceTwv2025} scale={confScale} />
          </div>
          <p className="mb-0 mt-4 max-w-[70ch] font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Conference tournaments are not included.
          </p>
        </section>

        <p className="mb-0 mt-10 max-w-[76ch] font-sans text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Composite ratings are based on KenPom, Bart Torvik and EvanMiya. Win probabilities use the same formula as
          the rest of the site: the gap between the two teams&apos; ratings, plus the site of the game.
        </p>
      </div>
      <Footer />
    </>
  );
}
