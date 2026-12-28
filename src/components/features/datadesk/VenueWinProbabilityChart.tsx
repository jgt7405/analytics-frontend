"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  venueProbabilities,
  type RatedTeam,
  type VenueProbabilities,
} from "@/content/datadesk/schedule-analysis/win-probability";

// Chance that the team ranked `baseRank` beats each opponent, at home, on a
// neutral floor and away. Opponents run from No. 1 (left) to last (right).

// Checked for color-blind separation and contrast on white and slate-900.
const VENUES: ReadonlyArray<{ key: keyof VenueProbabilities; label: string; color: string }> = [
  { key: "home", label: "Home", color: "#0097B2" },
  { key: "neutral", label: "Neutral", color: "#8B5CF6" },
  { key: "away", label: "Away", color: "#EA580C" },
];

const MARGIN = { top: 26, right: 14, bottom: 46, left: 46 };
const TOOLTIP_WIDTH = 190;

/** Whole percents, without rounding a possible result to 0% or 100%. */
function percent(p: number): string {
  if (p > 0.99) return ">99%";
  if (p < 0.01) return "<1%";
  return `${Math.round(p * 100)}%`;
}

export default function VenueWinProbabilityChart({
  teams,
  baseRank,
  season,
}: {
  teams: readonly RatedTeam[];
  baseRank: number;
  season: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const [baseTeam, baseRating] = teams[baseRank - 1];
  const rows = useMemo(
    () => teams.map(([, rating]) => venueProbabilities(baseRating, rating)),
    [teams, baseRating],
  );

  const last = teams.length;
  const plotWidth = Math.max(0, size.width - MARGIN.left - MARGIN.right);
  const plotHeight = Math.max(0, size.height - MARGIN.top - MARGIN.bottom);
  const x = (rank: number) => MARGIN.left + ((rank - 1) / (last - 1)) * plotWidth;
  const y = (p: number) => MARGIN.top + (1 - p) * plotHeight;
  const line = (key: keyof VenueProbabilities) =>
    rows.map((row, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)},${y(row[key]).toFixed(1)}`).join("");

  // Every 50th rank (every 100th on phones), and the last team unless its
  // label would run into the one before.
  const step = plotWidth < 480 ? 100 : 50;
  const ticks = [1];
  for (let rank = step; rank < last - step / 2; rank += step) ticks.push(rank);
  ticks.push(last);

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left;
    const rank = Math.round((offset / plotWidth) * (last - 1)) + 1;
    setActive(Math.min(last, Math.max(1, rank)));
  };

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const from = active ?? baseRank;
    const jump = event.shiftKey ? 10 : 1;
    const next: Record<string, number> = {
      ArrowLeft: from - jump,
      ArrowRight: from + jump,
      Home: 1,
      End: last,
    };
    if (event.key === "Escape") setActive(null);
    if (!(event.key in next)) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(1, next[event.key])));
  };

  const activeRow = active === null ? null : rows[active - 1];
  const activeX = active === null ? 0 : x(active);
  const tooltipLeft =
    activeX + 14 + TOOLTIP_WIDTH > size.width ? Math.max(0, activeX - 14 - TOOLTIP_WIDTH) : activeX + 14;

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
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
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
            style={{ left: tooltipLeft, bottom: MARGIN.bottom + 8, width: TOOLTIP_WIDTH }}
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
