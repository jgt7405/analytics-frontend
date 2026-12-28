"use client";

import { useId, useMemo, useState } from "react";
import {
  venueProbabilities,
  type RatedTeam,
} from "@/content/datadesk/schedule-analysis/win-probability";
import { MARGIN, VENUES, percent, useRankChart, type Venue } from "./rank-chart";

// Chance that the team ranked `baseRank` beats each opponent, at home, on a
// neutral floor and away. Opponents run from No. 1 (left) to last (right).

const TOOLTIP_WIDTH = 190;

export default function VenueWinProbabilityChart({
  teams,
  baseRank,
  season,
}: {
  teams: readonly RatedTeam[];
  baseRank: number;
  season: string;
}) {
  const helpId = useId();
  const [showTable, setShowTable] = useState(false);

  const [baseTeam, baseRating] = teams[baseRank - 1];
  const rows = useMemo(
    () => teams.map(([, rating]) => venueProbabilities(baseRating, rating)),
    [teams, baseRating],
  );

  const last = teams.length;
  const { boxRef, size, plotWidth, x, ticks, active, tooltipLeft, handlers } = useRankChart(last, baseRank);
  const plotHeight = Math.max(0, size.height - MARGIN.top - MARGIN.bottom);
  const y = (p: number) => MARGIN.top + (1 - p) * plotHeight;
  const line = (key: Venue) =>
    rows.map((row, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)},${y(row[key]).toFixed(1)}`).join("");

  const activeRow = active === null ? null : rows[active - 1];
  const activeX = active === null ? 0 : x(active);

  return (
    <div className="font-sans">
      <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {VENUES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: color }} />
            {label}
          </li>
        ))}
      </ul>

      <div ref={boxRef} className="relative mt-2 h-[340px] w-full md:h-[440px]">
        {plotWidth > 0 && (
          <svg
            width={size.width}
            height={size.height}
            role="group"
            tabIndex={0}
            aria-label={`${season}: chance that No. ${baseRank} ${baseTeam} beats each team at home, on a neutral floor and away, by the opponent's composite rating rank`}
            aria-describedby={helpId}
            className="absolute inset-0 touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#007F98]"
            {...handlers}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((p) => (
              <g key={p}>
                <line
                  x1={MARGIN.left}
                  x2={size.width - MARGIN.right}
                  y1={y(p)}
                  y2={y(p)}
                  className="stroke-slate-200 dark:stroke-slate-700"
                />
                <text
                  x={MARGIN.left - 8}
                  y={y(p)}
                  dy="0.35em"
                  textAnchor="end"
                  className="fill-slate-500 text-xs dark:fill-slate-400"
                >
                  {p * 100}%
                </text>
              </g>
            ))}
            {ticks.map((rank) => (
              <text
                key={rank}
                x={x(rank)}
                y={size.height - MARGIN.bottom + 18}
                textAnchor={rank === last ? "end" : "middle"}
                className="fill-slate-500 text-xs dark:fill-slate-400"
              >
                {rank}
              </text>
            ))}
            <text
              x={MARGIN.left + plotWidth / 2}
              y={size.height - 6}
              textAnchor="middle"
              className="fill-slate-600 text-xs font-semibold dark:fill-slate-300"
            >
              Opponent&apos;s composite rating rank
            </text>

            <line
              x1={x(baseRank)}
              x2={x(baseRank)}
              y1={MARGIN.top}
              y2={size.height - MARGIN.bottom}
              strokeDasharray="4 4"
              className="stroke-slate-400 dark:stroke-slate-500"
            />
            <text
              x={x(baseRank)}
              y={MARGIN.top - 10}
              textAnchor={x(baseRank) < 90 ? "start" : "middle"}
              className="fill-slate-600 text-xs font-semibold dark:fill-slate-300"
            >
              No. {baseRank} {baseTeam}
            </text>

            {VENUES.map(({ key, color }) => (
              <path key={key} d={line(key)} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
            ))}

            {activeRow && (
              <>
                <line
                  x1={activeX}
                  x2={activeX}
                  y1={MARGIN.top}
                  y2={size.height - MARGIN.bottom}
                  className="stroke-slate-500 dark:stroke-slate-300"
                />
                {VENUES.map(({ key, color }) => (
                  <circle
                    key={key}
                    cx={activeX}
                    cy={y(activeRow[key])}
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
        {active !== null && activeRow && (
          <div
            role="status"
            className="pointer-events-none absolute z-10 rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-600"
            style={{ left: tooltipLeft(TOOLTIP_WIDTH), bottom: MARGIN.bottom + 8, width: TOOLTIP_WIDTH }}
          >
            <p className="m-0 text-xs text-slate-500 dark:text-slate-400">Opponent: No. {active}</p>
            <p className="m-0 font-bold leading-snug text-[#071D43] dark:text-white">{teams[active - 1][0]}</p>
            {VENUES.map(({ key, label, color }) => (
              <p key={key} className="m-0 mt-1 flex items-center gap-2">
                <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: color }} />
                <span className="text-slate-600 dark:text-slate-300">{label}</span>
                <strong className="ml-auto tabular-nums text-[#071D43] dark:text-white">
                  {percent(activeRow[key])}
                </strong>
              </p>
            ))}
          </div>
        )}
      </div>
      <p id={helpId} className="sr-only">
        Use the left and right arrow keys to move between opponents. The table below lists every value.
      </p>

      <details className="mt-3" onToggle={(event) => setShowTable(event.currentTarget.open)}>
        <summary className="cursor-pointer text-sm font-semibold text-[#007F98] dark:text-[#41B8D5]">
          Show every opponent in a table
        </summary>
        {showTable && (
          <div className="mt-3 max-h-[420px] overflow-auto rounded-lg ring-1 ring-inset ring-slate-200 dark:ring-slate-700">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th scope="col" className="px-2 py-2 text-right">Rank</th>
                  <th scope="col" className="px-2 py-2 text-left">Opponent</th>
                  {VENUES.map(({ key, label }) => (
                    <th key={key} scope="col" className="px-2 py-2 text-right">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={teams[i][0]} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-2 py-1.5 text-right tabular-nums text-slate-500 dark:text-slate-400">{i + 1}</td>
                    <th scope="row" className="px-2 py-1.5 text-left font-medium">{teams[i][0]}</th>
                    {VENUES.map(({ key }) => (
                      <td key={key} className="px-2 py-1.5 text-right tabular-nums">{percent(row[key])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </div>
  );
}
