"use client";

import { useId, useMemo, useState } from "react";
import {
  venueProbabilities,
  type RatedTeam,
} from "@/content/datadesk/schedule-analysis/win-probability";
import { MARGIN, VENUES, percent, useRankChart, type Venue } from "./rank-chart";

// The team ranked `baseRank` against each opponent rank in two seasons: both
// seasons' win probabilities on top, the gap between them underneath.

interface Season {
  season: string;
  teams: readonly RatedTeam[];
}

const TOOLTIP_WIDTH = 230;
/** Space between the two panels, for the lower one's title. */
const PANEL_GAP = 44;
const KEY_RANKS = [1, 5, 10, 25, 50, 75, 100, 150, 200, 300];
/** Seasons this close (in percentage points) count as the same. */
const CLOSE = 3;

const signed = (points: number) =>
  points === 0 ? "0" : `${points > 0 ? "+" : "\u2212"}${Math.abs(points)}`;

/** Difference of the percents as shown: ">99%" and "<1%" count as 99 and 1. */
const shownPoints = (p: number) => Math.min(99, Math.max(1, Math.round(p * 100)));
const shownGap = (now: number, before: number) => shownPoints(now) - shownPoints(before);

export default function SeasonComparisonChart({
  current,
  previous,
  baseRank,
}: {
  current: Season;
  previous: Season;
  baseRank: number;
}) {
  const helpId = useId();
  const [venue, setVenue] = useState<Venue>("neutral");
  const { label: venueLabel, color } = VENUES.find(({ key }) => key === venue)!;
  const where = { home: "at home", neutral: "on a neutral floor", away: "away" }[venue];

  // Ranks both seasons have.
  const last = Math.min(current.teams.length, previous.teams.length);
  const { now, before, gaps } = useMemo(() => {
    const chances = ({ teams }: Season) =>
      teams.slice(0, last).map(([, rating]) => venueProbabilities(teams[baseRank - 1][1], rating)[venue]);
    const now = chances(current);
    const before = chances(previous);
    return { now, before, gaps: now.map((p, i) => (p - before[i]) * 100) };
  }, [current, previous, baseRank, venue, last]);

  const closeRanks = gaps.filter((gap) => Math.abs(gap) <= CLOSE).length;
  const widest = gaps.reduce((best, gap, i) => (Math.abs(gap) > Math.abs(gaps[best]) ? i : best), 0);

  const { boxRef, size, plotWidth, x, ticks, active, tooltipLeft, handlers } = useRankChart(last, baseRank);
  const drawable = Math.max(0, size.height - MARGIN.top - MARGIN.bottom - PANEL_GAP);
  const topHeight = drawable * 0.68;
  const gapHeight = drawable - topHeight;
  const gapTop = MARGIN.top + topHeight + PANEL_GAP;
  const gapLimit = Math.max(10, Math.ceil(Math.abs(gaps[widest]) / 5) * 5);
  const y = (p: number) => MARGIN.top + (1 - p) * topHeight;
  const gapY = (points: number) => gapTop + ((gapLimit - points) / (2 * gapLimit)) * gapHeight;
  const path = (values: number[], scale: (value: number) => number) =>
    values.map((value, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)},${scale(value).toFixed(1)}`).join("");

  const axisText = "fill-slate-500 text-xs dark:fill-slate-400";
  const titleText = "fill-slate-600 text-xs font-semibold dark:fill-slate-300";
  const gridLine = "stroke-slate-200 dark:stroke-slate-700";
  const previousLine = "stroke-slate-500 dark:stroke-slate-400";

  return (
    <div className="font-sans">
      <div role="group" aria-label="Game location" className="flex flex-wrap gap-2">
        {VENUES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === venue}
            onClick={() => setVenue(key)}
            className={`min-h-[40px] cursor-pointer rounded-full border-0 px-4 font-sans text-sm font-semibold ring-1 ring-inset ${
              key === venue
                ? "bg-[#071D43] text-white ring-[#071D43] dark:bg-white dark:text-[#071D43] dark:ring-white"
                : "bg-transparent text-slate-700 ring-slate-300 hover:ring-[#007F98] dark:text-slate-200 dark:ring-slate-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mb-0 mt-4 max-w-[70ch] text-base leading-relaxed text-slate-700 dark:text-slate-200">
        Playing {where}, the two seasons are within {CLOSE} percentage points of each other at{" "}
        <strong>
          {closeRanks} of {last}
        </strong>{" "}
        ranks. The widest gap is <strong>{Math.abs(gaps[widest]).toFixed(0)} points</strong>, against No.{" "}
        {widest + 1}.
      </p>

      <ul className="mb-0 mt-4 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: color }} />
          {current.season}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5 border-0 border-t-[3px] border-dashed border-slate-500 dark:border-slate-400" />
          {previous.season}
        </li>
      </ul>

      <div ref={boxRef} className="relative mt-2 h-[480px] w-full md:h-[580px]">
        {plotWidth > 0 && (
          <svg
            width={size.width}
            height={size.height}
            role="group"
            tabIndex={0}
            aria-label={`${venueLabel}: chance that the No. ${baseRank} team beats each opponent rank in ${current.season} and ${previous.season}, and the gap between the two`}
            aria-describedby={helpId}
            className="absolute inset-0 touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#007F98]"
            {...handlers}
          >
            <text x={MARGIN.left} y={MARGIN.top - 10} className={titleText}>
              Chance No. {baseRank} wins
            </text>
            {[0, 0.25, 0.5, 0.75, 1].map((p) => (
              <g key={p}>
                <line x1={MARGIN.left} x2={size.width - MARGIN.right} y1={y(p)} y2={y(p)} className={gridLine} />
                <text x={MARGIN.left - 8} y={y(p)} dy="0.35em" textAnchor="end" className={axisText}>
                  {p * 100}%
                </text>
              </g>
            ))}
            <path
              d={path(before, y)}
              fill="none"
              strokeWidth={2}
              strokeDasharray="6 4"
              strokeLinejoin="round"
              className={previousLine}
            />
            <path d={path(now, y)} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />

            <text x={MARGIN.left} y={gapTop - 12} className={titleText}>
              Change from {previous.season}, in points
            </text>
            {[gapLimit, 0, -gapLimit].map((points) => (
              <g key={points}>
                <line
                  x1={MARGIN.left}
                  x2={size.width - MARGIN.right}
                  y1={gapY(points)}
                  y2={gapY(points)}
                  className={points === 0 ? "stroke-slate-400 dark:stroke-slate-500" : gridLine}
                />
                <text x={MARGIN.left - 8} y={gapY(points)} dy="0.35em" textAnchor="end" className={axisText}>
                  {signed(points)}
                </text>
              </g>
            ))}
            <text x={size.width - MARGIN.right} y={gapY(gapLimit) + 16} textAnchor="end" className={axisText}>
              Easier this season
            </text>
            <text x={size.width - MARGIN.right} y={gapY(-gapLimit) - 8} textAnchor="end" className={axisText}>
              Harder this season
            </text>
            <path
              d={`${path(gaps, gapY)}L${x(last)},${gapY(0)}L${x(1)},${gapY(0)}Z`}
              fill={color}
              fillOpacity={0.2}
            />
            <path d={path(gaps, gapY)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />

            {ticks.map((rank) => (
              <text
                key={rank}
                x={x(rank)}
                y={size.height - MARGIN.bottom + 18}
                textAnchor={rank === last ? "end" : "middle"}
                className={axisText}
              >
                {rank}
              </text>
            ))}
            <text x={MARGIN.left + plotWidth / 2} y={size.height - 6} textAnchor="middle" className={titleText}>
              Opponent&apos;s composite rating rank
            </text>

            {active !== null && (
              <>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={MARGIN.top}
                  y2={size.height - MARGIN.bottom}
                  className="stroke-slate-500 dark:stroke-slate-300"
                />
                <circle
                  cx={x(active)}
                  cy={y(before[active - 1])}
                  r={5}
                  strokeWidth={2}
                  className="fill-slate-500 stroke-white dark:fill-slate-400 dark:stroke-slate-900"
                />
                {[y(now[active - 1]), gapY(gaps[active - 1])].map((cy, i) => (
                  <circle
                    key={i}
                    cx={x(active)}
                    cy={cy}
                    r={5}
                    fill={color}
                    strokeWidth={2}
                    className="stroke-white dark:stroke-slate-900"
                  />
                ))}
              </>
            )}
          </svg>
        )}
        {active !== null && plotWidth > 0 && (
          <div
            role="status"
            className="pointer-events-none absolute z-10 rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-600"
            style={{
              left: tooltipLeft(TOOLTIP_WIDTH),
              bottom: size.height - MARGIN.top - topHeight + 8,
              width: TOOLTIP_WIDTH,
            }}
          >
            <p className="m-0 font-bold text-[#071D43] dark:text-white">Opponent: No. {active}</p>
            {[
              { ...current, chance: now[active - 1] },
              { ...previous, chance: before[active - 1] },
            ].map(({ season, teams, chance }) => (
              <p key={season} className="m-0 mt-1 flex items-baseline gap-2 leading-snug">
                <span className="min-w-0 text-slate-600 dark:text-slate-300">
                  {season} {teams[active - 1][0]}
                </span>
                <strong className="ml-auto tabular-nums text-[#071D43] dark:text-white">{percent(chance)}</strong>
              </p>
            ))}
            <p className="m-0 mt-1 flex gap-2">
              <span className="text-slate-600 dark:text-slate-300">Change</span>
              <strong className="ml-auto tabular-nums text-[#071D43] dark:text-white">
                {signed(shownGap(now[active - 1], before[active - 1]))}
              </strong>
            </p>
          </div>
        )}
      </div>
      <p id={helpId} className="sr-only">
        Use the left and right arrow keys to move between opponent ranks. The table below lists key ranks.
      </p>

      <table className="mt-6 w-full border-collapse text-sm">
        <caption className="pb-2 text-left text-base font-bold text-[#071D43] dark:text-white">
          Chance No. {baseRank} wins {where}, by opponent
        </caption>
        <thead className="text-slate-600 dark:text-slate-300">
          <tr className="border-0 border-b border-solid border-slate-300 dark:border-slate-600">
            <th scope="col" className="py-2 pr-2 text-left">Opponent</th>
            <th scope="col" className="px-2 py-2 text-right">{previous.season}</th>
            <th scope="col" className="px-2 py-2 text-right">{current.season}</th>
            <th scope="col" className="py-2 pl-2 text-right">Change</th>
          </tr>
        </thead>
        <tbody>
          {[...KEY_RANKS.filter((rank) => rank < last), last].map((rank) => (
            <tr key={rank} className="border-0 border-b border-solid border-slate-100 dark:border-slate-800">
              <th scope="row" className="py-2 pr-2 text-left font-semibold">No. {rank}</th>
              {[
                { teams: previous.teams, chance: before[rank - 1] },
                { teams: current.teams, chance: now[rank - 1] },
              ].map(({ teams, chance }, i) => (
                <td key={i} className="px-2 py-2 text-right tabular-nums">
                  <span className="block font-semibold">{percent(chance)}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{teams[rank - 1][0]}</span>
                </td>
              ))}
              <td className="py-2 pl-2 text-right font-semibold tabular-nums">
                {signed(shownGap(now[rank - 1], before[rank - 1]))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
