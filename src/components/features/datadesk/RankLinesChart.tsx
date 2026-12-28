"use client";

import { useId, useState } from "react";
import type { RatedTeam } from "@/content/datadesk/schedule-analysis/win-probability";
import { MARGIN, useRankChart } from "./rank-chart";

// Lines across every opponent, from No. 1 (left) to last (right), for a team
// ranked `baseRank`: hover, touch or arrow keys read out one opponent, and a
// table lists them all.

export interface RankLine {
  key: string;
  label: string;
  color: string;
  /** One value per opponent, best-ranked first. */
  values: readonly number[];
}

const TOOLTIP_WIDTH = 210;

export default function RankLinesChart({
  teams,
  baseRank,
  lines,
  ticks: valueTicks,
  formatTick,
  formatValue,
  label,
  tooltipSide,
}: {
  teams: readonly RatedTeam[];
  baseRank: number;
  lines: readonly RankLine[];
  /** Gridlines, lowest first; the first and last are the axis limits. */
  ticks: readonly number[];
  formatTick: (value: number) => string;
  formatValue: (value: number) => string;
  /** What the chart shows, for screen readers. */
  label: string;
  /** Where the lines leave room for the readout. */
  tooltipSide: "top" | "bottom";
}) {
  const helpId = useId();
  const [showTable, setShowTable] = useState(false);

  const [baseTeam] = teams[baseRank - 1];

  const last = teams.length;
  const { boxRef, size, plotWidth, x, ticks, active, tooltipLeft, handlers } = useRankChart(last, baseRank);
  const plotHeight = Math.max(0, size.height - MARGIN.top - MARGIN.bottom);
  const low = valueTicks[0];
  const high = valueTicks[valueTicks.length - 1];
  const y = (value: number) => MARGIN.top + ((high - value) / (high - low)) * plotHeight;
  const path = (values: readonly number[]) =>
    values.map((value, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)},${y(value).toFixed(1)}`).join("");

  const activeX = active === null ? 0 : x(active);

  return (
    <div className="font-sans">
      <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {lines.map(({ key, label, color }) => (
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
            aria-label={label}
            aria-describedby={helpId}
            className="absolute inset-0 touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#007F98]"
            {...handlers}
          >
            {valueTicks.map((p) => (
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
                  {formatTick(p)}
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

            {lines.map(({ key, color, values }) => (
              <path key={key} d={path(values)} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
            ))}

            {active !== null && (
              <>
                <line
                  x1={activeX}
                  x2={activeX}
                  y1={MARGIN.top}
                  y2={size.height - MARGIN.bottom}
                  className="stroke-slate-500 dark:stroke-slate-300"
                />
                {lines.map(({ key, color, values }) => (
                  <circle
                    key={key}
                    cx={activeX}
                    cy={y(values[active - 1])}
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
            style={{ left: tooltipLeft(TOOLTIP_WIDTH), [tooltipSide]: MARGIN[tooltipSide] + 8, width: TOOLTIP_WIDTH }}
          >
            <p className="m-0 text-xs text-slate-500 dark:text-slate-400">Opponent: No. {active}</p>
            <p className="m-0 font-bold leading-snug text-[#071D43] dark:text-white">{teams[active - 1][0]}</p>
            {lines.map(({ key, label, color, values }) => (
              <p key={key} className="m-0 mt-1 flex items-center gap-2">
                <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: color }} />
                <span className="text-slate-600 dark:text-slate-300">{label}</span>
                <strong className="ml-auto tabular-nums text-[#071D43] dark:text-white">
                  {formatValue(values[active - 1])}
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
                  {lines.map(({ key, label }) => (
                    <th key={key} scope="col" className="px-2 py-2 text-right">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teams.map(([team], i) => (
                  <tr key={team} className="border-0 border-t border-solid border-slate-100 dark:border-slate-800">
                    <td className="px-2 py-1.5 text-right tabular-nums text-slate-500 dark:text-slate-400">{i + 1}</td>
                    <th scope="row" className="px-2 py-1.5 text-left font-medium">{team}</th>
                    {lines.map(({ key, values }) => (
                      <td key={key} className="px-2 py-1.5 text-right tabular-nums">{formatValue(values[i])}</td>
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
