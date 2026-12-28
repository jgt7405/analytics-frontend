import Image from "next/image";
import {
  LAST_SEASON_76_TEAM_CUTOFF,
  TWV_TARGETS,
  type TargetTeam,
} from "@/content/datadesk/schedule-analysis/twv-targets";
import type { TwvNeededLine, TwvNeededResponse } from "@/types/basketball";

// One row per tournament target on a shared TWV scale: this season's simulated
// teams as a hill, last season's actual teams as logos below it. Positions are
// percentages of the row, so it needs no script in the browser.

const TEAL = "#0097B2";

/** One decimal, with a real minus sign and no "-0.0". */
function twv(value: number): string {
  const text = Math.abs(value).toFixed(1);
  return value < 0 && text !== "0.0" ? `\u2212${text}` : text;
}

/** The hill's outline in a 100 x 100 box, its peak at the top. */
function hillPath(line: TwvNeededLine, binWidth: number, x: (value: number) => number): string {
  const shares = new Map(line.bins);
  const first = line.bins[0][0];
  const last = line.bins[line.bins.length - 1][0];
  const peak = Math.max(...line.bins.map(([, share]) => share));
  const points: Array<[number, number]> = [];
  // From one empty bin below to one above, so it starts and ends at zero.
  for (let start = first - binWidth; start <= last + binWidth; start += binWidth) {
    points.push([x(start + binWidth / 2), 100 - (100 * (shares.get(start) ?? 0)) / peak]);
  }
  // Level control points: smooth, and never above the peak or below zero.
  const curve = points.slice(1).map(([px, py], i) => {
    const [qx, qy] = points[i];
    const middle = (px + qx) / 2;
    return `C${middle},${qy} ${middle},${py} ${px},${py}`;
  });
  return `M${points[0].join(",")}${curve.join("")}Z`;
}

/** Row for each team so that logos `gap` TWV wide never overlap. */
function lanes(teams: readonly TargetTeam[], gap: number): number[] {
  const ends: number[] = [];
  const lane = new Map<TargetTeam, number>();
  for (const team of [...teams].sort((a, b) => a.twv - b.twv)) {
    const free = ends.findIndex((end) => team.twv - end >= gap);
    const row = free === -1 ? ends.length : free;
    ends[row] = team.twv;
    lane.set(team, row);
  }
  return teams.map((team) => lane.get(team)!);
}

function Logos({
  teams,
  x,
  size,
  gap,
  className,
}: {
  teams: readonly TargetTeam[];
  x: (value: number) => number;
  size: number;
  gap: number;
  className: string;
}) {
  const rows = lanes(teams, gap);
  const step = size + 4;
  return (
    <div className={`relative ${className}`} style={{ height: (Math.max(...rows) + 1) * step + 6 }}>
      {teams.map((team, i) => (
        <div key={team.team} className="absolute top-0 -translate-x-1/2" style={{ left: `${x(team.twv)}%` }}>
          <span
            aria-hidden="true"
            className="mx-auto block w-px bg-slate-400 dark:bg-slate-500"
            style={{ height: rows[i] * step + 6 }}
          />
          <span
            className="relative flex items-center justify-center rounded-full bg-white p-[3px] ring-1 ring-slate-300"
            style={{ width: size, height: size }}
            title={`${team.team}: ${twv(team.twv)}`}
          >
            <Image src={team.logo} alt="" width={size} height={size} className="h-full w-full object-contain" />
          </span>
        </div>
      ))}
    </div>
  );
}

export default function TwvTargetsChart({
  data,
  currentSeason,
  previousSeason,
}: {
  data: TwvNeededResponse;
  currentSeason: string;
  previousSeason: string;
}) {
  const lines = new Map(data.lines.map((line) => [line.line, line]));
  const rows = TWV_TARGETS.flatMap((target) => {
    const line = lines.get(target.line);
    return line?.bins.length ? [{ ...target, now: line }] : [];
  });

  const values = rows.flatMap(({ now, lastSeason }) => [now.low, now.high, ...lastSeason.map((t) => t.twv)]);
  const low = Math.floor(Math.min(...values, LAST_SEASON_76_TEAM_CUTOFF)) - 1;
  const high = Math.ceil(Math.max(...values)) + 1;
  const x = (value: number) => ((value - low) / (high - low)) * 100;
  const ticks: number[] = [];
  for (let tick = Math.ceil(low / 5) * 5; tick <= high; tick += 5) ticks.push(tick);
  // TWV covered by one pixel in the narrowest phone and desktop cards.
  const perPixel = { phone: (high - low) / 285, desktop: (high - low) / 640 };

  const scale = (
    <div aria-hidden="true" className="relative h-5 text-xs text-slate-500 dark:text-slate-400">
      {ticks.map((tick) => (
        <span key={tick} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${x(tick)}%` }}>
          {tick < 0 ? `\u2212${-tick}` : tick}
        </span>
      ))}
    </div>
  );

  return (
    <div className="font-sans">
      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm text-slate-700 dark:text-slate-200">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-5 rounded-sm" style={{ background: TEAL }} />
          {currentSeason}: middle 90% of {data.scenarios.toLocaleString("en-US")} scenarios
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-5 rounded-sm opacity-30" style={{ background: TEAL }} />
          Full range
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-4 w-4 rounded-full bg-white ring-1 ring-slate-400" />
          {previousSeason}: actual teams
        </li>
      </ul>

      {/* The scale repeats below the last row: the card is taller than a screen. */}
      <p className="m-0 mt-5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">TWV</p>
      {scale}

      <ol className="m-0 list-none p-0">
        {rows.map(({ line, label, now, lastSeason }) => {
          const path = hillPath(now, data.bin_width, x);
          const average = lastSeason.reduce((sum, team) => sum + team.twv, 0) / lastSeason.length;
          const cutoff = line === "last_in";
          return (
            <li key={line} className="border-0 border-t border-solid border-slate-200 py-5 first:border-t-0 dark:border-slate-700">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <h3 className="m-0 text-xl font-extrabold tracking-tight text-[#071D43] md:text-2xl dark:text-white">
                  {label}
                </h3>
                <dl className="m-0 flex gap-x-8 text-sm text-slate-600 dark:text-slate-300">
                  <div>
                    <dt>{currentSeason} typical</dt>
                    <dd className="m-0">
                      <strong className="text-2xl tabular-nums text-[#071D43] dark:text-white">{twv(now.median)}</strong>
                      <span className="block tabular-nums">
                        {twv(now.p5)} to {twv(now.p95)}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>
                      {previousSeason} {cutoff ? "actual" : "average"}
                    </dt>
                    <dd className="m-0">
                      <strong className="text-2xl tabular-nums text-[#071D43] dark:text-white">{twv(average)}</strong>
                      <span className="block tabular-nums">
                        {cutoff
                          ? "68-team field"
                          : `${twv(lastSeason[lastSeason.length - 1].twv)} to ${twv(lastSeason[0].twv)}`}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="relative mt-3">
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    aria-hidden="true"
                    className="absolute inset-y-0 w-px bg-slate-200 dark:bg-slate-700"
                    style={{ left: `${x(tick)}%` }}
                  />
                ))}
                <div className="relative h-16 border-0 border-b border-solid border-slate-400 md:h-20 dark:border-slate-500">
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <clipPath id={`twv-middle-${line}`}>
                      <rect x={x(now.p5)} y={0} width={x(now.p95) - x(now.p5)} height={100} />
                    </clipPath>
                    <path d={path} fill={TEAL} fillOpacity={0.3} />
                    <path d={path} fill={TEAL} clipPath={`url(#twv-middle-${line})`} />
                  </svg>
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#071D43] dark:bg-white"
                    style={{ left: `${x(now.median)}%` }}
                  />
                </div>
                <Logos teams={lastSeason} x={x} size={24} gap={26 * perPixel.phone} className="md:hidden" />
                <Logos teams={lastSeason} x={x} size={32} gap={34 * perPixel.desktop} className="hidden md:block" />
              </div>

              <p className="mb-0 mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {previousSeason}: {lastSeason.map((team) => `${team.team} ${twv(team.twv)}`).join(", ")}.
                {cutoff &&
                  ` That was the lowest TWV to get an at-large bid. With 76 teams, we estimate the cutoff would have been about ${twv(LAST_SEASON_76_TEAM_CUTOFF)}.`}
              </p>
            </li>
          );
        })}
      </ol>
      {scale}
      <p className="m-0 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">TWV</p>
    </div>
  );
}
