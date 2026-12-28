import Image from "next/image";
import {
  LAST_SEASON_76_TEAM_CUTOFF,
  TWV_TARGETS,
} from "@/content/datadesk/schedule-analysis/twv-targets";
import type { TwvNeededLine, TwvNeededResponse } from "@/types/basketball";

// The lowest TWV that still got each tournament target, on a shared scale: one
// value per simulated scenario this season as a hill, last season's actual
// team as a logo below it. Positions are percentages of the row, so it needs
// no script in the browser.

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
    if (!line?.bins.length) return [];
    // Best TWV first, so the last one is the lowest.
    const others = target.lastSeason.slice(0, -1);
    return [{ ...target, now: line, others, lowest: target.lastSeason[target.lastSeason.length - 1] }];
  });

  const values = rows.flatMap(({ now, lowest }) => [now.low, now.high, lowest.twv]);
  const low = Math.floor(Math.min(...values, LAST_SEASON_76_TEAM_CUTOFF)) - 1;
  const high = Math.ceil(Math.max(...values)) + 1;
  const x = (value: number) => ((value - low) / (high - low)) * 100;
  const ticks: number[] = [];
  for (let tick = Math.ceil(low / 5) * 5; tick <= high; tick += 5) ticks.push(tick);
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
          {previousSeason}: actual team
        </li>
      </ul>

      {/* The scale repeats below the last row: the card is taller than a screen. */}
      <p className="m-0 mt-5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">TWV</p>
      {scale}

      <ol className="m-0 list-none p-0">
        {rows.map(({ line, label, now, lowest, others, note }) => {
          const path = hillPath(now, data.bin_width, x);
          const cutoff = line === "last_in";
          return (
            <li key={line} className="border-0 border-t border-solid border-slate-200 py-5 first:border-t-0 dark:border-slate-700">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <h3 className="m-0 text-xl font-extrabold tracking-tight text-[#071D43] md:text-2xl dark:text-white">
                  {cutoff ? label : `Lowest ${label}`}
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
                      {previousSeason} actual
                    </dt>
                    <dd className="m-0">
                      <strong className="text-2xl tabular-nums text-[#071D43] dark:text-white">{twv(lowest.twv)}</strong>
                      <span className="block">{lowest.team}</span>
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
                <div className="relative h-11 md:h-14">
                  <div className="absolute top-0 -translate-x-1/2" style={{ left: `${x(lowest.twv)}%` }}>
                    <span aria-hidden="true" className="mx-auto block h-2 w-px bg-slate-400 dark:bg-slate-500" />
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white p-1 ring-1 ring-slate-300 md:h-10 md:w-10">
                      <Image src={lowest.logo} alt="" width={40} height={40} className="h-full w-full object-contain" />
                    </span>
                  </div>
                </div>
              </div>

              <p className="mb-0 mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {cutoff
                  ? `${previousSeason}: ${lowest.team} had the lowest TWV to get an at-large bid, in a 68-team field. With 76 teams, we estimate the cutoff would have been about ${twv(LAST_SEASON_76_TEAM_CUTOFF)}.`
                  : `Other ${previousSeason} ${label}s: ${others.map((team) => `${team.team} ${twv(team.twv)}`).join(", ")}.${note ? ` ${note}` : ""}`}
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
