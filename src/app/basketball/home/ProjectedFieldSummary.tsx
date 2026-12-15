import Link from "next/link";
import { conferenceLabel } from "@/lib/display-names";
import type { NCAAProjectionsResponse, NCAATeam } from "@/hooks/useNCAAProjections";

// Plain-text bracketology, server-rendered below the bracket table. Searches
// for "bracketology" and "NCAA tournament projections" land on this page; the
// dated heading, seed lines and bubble lists put the projection in the HTML
// as text (the table is built for the eye), and every team name links to its
// team page. Football home has the same block for the CFP field. With
// `snapshot` it describes the Current Snapshot instead (the field picked from
// results and ratings to date), shown in the browser when that view is on.

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-01 08:26:42" -> { label: "December 1, 2026", iso: "2026-12-01" }.
 *  Parsed by hand so the server's time zone can't shift the day. */
export function projectionDate(raw?: string) {
  const match = raw?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, year, month, day] = match;
  return {
    label: `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`,
    iso: `${year}-${month}-${day}`,
  };
}

function TeamLinks({ teams }: { teams: NCAATeam[] }) {
  return (
    <>
      {teams.map((team, i) => (
        <span key={team.team_name}>
          {i > 0 && ", "}
          <Link
            href={`/basketball/team/${encodeURIComponent(team.team_name)}/`}
            prefetch={false}
            className="text-inherit underline"
          >
            {team.team_name}
          </Link>
        </span>
      ))}
    </>
  );
}

export default function ProjectedFieldSummary({
  data,
  snapshot = false,
}: {
  data: NCAAProjectionsResponse;
  snapshot?: boolean;
}) {
  const field = data.tournament_teams ?? [];
  if (field.length === 0) return null;
  if (snapshot && data.current_available === false) return null;
  const updated = projectionDate(data.last_updated);

  const seedLines = new Map<number, NCAATeam[]>();
  for (const team of field) {
    const seed = Number(team.seed);
    if (!Number.isFinite(seed)) continue;
    seedLines.set(seed, [...(seedLines.get(seed) ?? []), team]);
  }
  const lastFourIn = field.filter((t) => t.category === "Last 4 In");
  const bids = new Map<string, number>();
  for (const team of field) {
    const conf = conferenceLabel("basketball", team.full_conference_name);
    bids.set(conf, (bids.get(conf) ?? 0) + 1);
  }
  const multiBid = [...bids.entries()]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  return (
    <section className="pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          {snapshot ? "NCAA Tournament field: current snapshot" : "Projected NCAA Tournament field"}
          {updated && (
            <>
              {" "}
              (updated <time dateTime={updated.iso}>{updated.label}</time>)
            </>
          )}
        </h2>
        <p className="mb-2">
          {snapshot ? (
            <>
              The {field.length}-team NCAA tournament field as it stands today,
              from teams&apos; results and ratings so far:{" "}
              {data.total_auto_bids} automatic bids for the projected
              conference champions and {data.total_at_large_bids} at-large bids.
            </>
          ) : (
            <>
              The {field.length}-team NCAA tournament field projected from 1,000
              simulated seasons: {data.total_auto_bids} automatic bids for
              conference tournament champions and {data.total_at_large_bids}{" "}
              at-large bids.
            </>
          )}
        </p>
        <h3 className="mb-1 mt-3 font-bold text-slate-700 dark:text-slate-300">
          {snapshot ? "Seed lines" : "Projected seed lines"}
        </h3>
        <ul className="mb-2">
          {[...seedLines.entries()]
            .sort((a, b) => a[0] - b[0])
            .map(([seed, teams]) => (
              <li key={seed}>
                {seed} seeds: <TeamLinks teams={teams} />
              </li>
            ))}
        </ul>
        <h3 className="mb-1 mt-3 font-bold text-slate-700 dark:text-slate-300">
          Bubble
        </h3>
        <ul className="mb-2">
          {lastFourIn.length > 0 && (
            <li>
              Last four in: <TeamLinks teams={lastFourIn} />
            </li>
          )}
          {data.first_four_out?.length > 0 && (
            <li>
              First four out: <TeamLinks teams={data.first_four_out} />
            </li>
          )}
          {data.next_four_out?.length > 0 && (
            <li>
              Next four out: <TeamLinks teams={data.next_four_out} />
            </li>
          )}
        </ul>
        {multiBid.length > 0 && (
          <>
            <h3 className="mb-1 mt-3 font-bold text-slate-700 dark:text-slate-300">
              {snapshot ? "Bids by conference" : "Projected bids by conference"}
            </h3>
            <p className="mb-2">
              {multiBid.map(([conf, n]) => `${conf} ${n}`).join(", ")};{" "}
              {snapshot
                ? "every other conference sends one team, its projected champion."
                : "every other conference is projected to send one team, its tournament champion."}
            </p>
          </>
        )}
        <p>
          Each team&apos;s chance of reaching every round is on the{" "}
          <Link href="/basketball/ncaa-tourney/" className="text-inherit underline">
            NCAA tournament odds
          </Link>{" "}
          page, its chance of each seed line on the{" "}
          <Link href="/basketball/seed/" className="text-inherit underline">
            seed projections
          </Link>{" "}
          page, and conference bid counts on the{" "}
          <Link href="/basketball/conf-data/" className="text-inherit underline">
            bids by conference
          </Link>{" "}
          page. To see how results change a conference&apos;s race, pick
          winners in the{" "}
          <Link href="/basketball/whatif/" className="text-inherit underline">
            what-if simulator
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
