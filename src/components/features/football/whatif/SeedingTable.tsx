"use client";

// CFP seeding, current vs what-if: one row per team, one column per seed
// (1-12) plus CFP % and average seed. Same look as the basketball what-if's
// "Projected Seeding (Tiebreakers Applied)" table (FullStandingsTable): gray
// tiles with dark numbers, faint green/red on cells a pick changed, the
// change in small type underneath, sortable headers.

import TeamLogo from "@/components/ui/TeamLogo";
import { cn } from "@/lib/utils";
import type { TitleSeedRow } from "@/types/football";
import { useMemo, useState } from "react";
import styles from "./SeedingTable.module.css";

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
// Changes smaller than this (percentage points / seeds) aren't marked.
const MIN_CHANGE = 0.05;
const CELL_STYLE = { height: "2.35rem", padding: 0 } as const;

type SortKey = "avg" | "cfp" | `s_${number}`;

function ordinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

function cfpPct(seeds: number[] | null): number {
  return seeds ? seeds.reduce((sum, p) => sum + p, 0) : 0;
}

/** Tile: the value with its change underneath; tinted when it changed. */
function Tile({ value, delta, digits = 1, suffix = "", lowerIsBetter = false }: {
  value: string;
  delta: number | null;
  digits?: number;
  suffix?: string;
  lowerIsBetter?: boolean;
}) {
  const changed = delta !== null && Math.abs(delta) >= MIN_CHANGE;
  const good = changed && (lowerIsBetter ? delta < 0 : delta > 0);
  return (
    <div className={cn(styles.tile, changed && (good ? styles.tileUp : styles.tileDown))}>
      <span>{value}</span>
      <span className={cn("text-[8px]", changed ? (good ? "text-green-600" : "text-red-500") : "invisible")}>
        {changed ? `${delta > 0 ? "+" : ""}${delta.toFixed(digits)}${suffix}` : " "}
      </span>
    </div>
  );
}

export default function SeedingTable({
  rows,
  hasCalculated,
  isScreenshotMode = false,
}: {
  rows: TitleSeedRow[];
  hasCalculated: boolean;
  isScreenshotMode?: boolean;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("avg");
  const [sortAsc, setSortAsc] = useState(true);

  const view = useMemo(
    () =>
      rows.map((r) => {
        const seeds = hasCalculated && r.seeds_whatif ? r.seeds_whatif : r.seeds_current;
        const avg = hasCalculated ? r.avg_seed_whatif : r.avg_seed_current;
        return { row: r, seeds, avg, cfp: cfpPct(seeds) };
      }),
    [rows, hasCalculated],
  );

  const sorted = useMemo(() => {
    const value = (v: (typeof view)[number]) => {
      if (sortKey === "avg") return v.avg ?? 99;
      if (sortKey === "cfp") return v.cfp;
      return v.seeds[parseInt(sortKey.slice(2), 10) - 1] ?? 0;
    };
    return [...view].sort((a, b) => (sortAsc ? value(a) - value(b) : value(b) - value(a)));
  }, [view, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === "avg");
    }
  };

  if (!rows.length) return null;

  const sortArrow = (key: SortKey) =>
    sortKey === key ? (
      <svg className="ml-0.5 inline-block" width="7" height="7" viewBox="0 0 8 8" fill="currentColor">
        {sortAsc ? <polygon points="0,6 8,6 4,1" /> : <polygon points="0,2 8,2 4,7" />}
      </svg>
    ) : null;

  const thSort =
    "text-center py-2 px-1.5 font-normal cursor-pointer hover:text-gray-800 dark:hover:text-gray-100 select-none whitespace-nowrap";

  return (
    <div className={cn(styles.scrollViewport, "overflow-x-auto border border-gray-200 dark:border-gray-600 rounded-lg")}>
      <table className={cn(styles.table, "text-xs")} style={{ width: "auto" }}>
        <thead>
          <tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-300">
            <th className={cn(!isScreenshotMode && styles.stickyCell, "text-left py-2 px-2 font-normal")}>Team</th>
            <th className={thSort} onClick={() => handleSort("cfp")}>
              CFP %{sortArrow("cfp")}
            </th>
            <th className={thSort} onClick={() => handleSort("avg")}>
              Avg{sortArrow("avg")}
            </th>
            {SEEDS.map((seed) => (
              <th key={seed} className={thSort} onClick={() => handleSort(`s_${seed}`)}>
                {ordinal(seed)}
                {sortArrow(`s_${seed}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(({ row, seeds, avg, cfp }) => (
            <tr key={row.team_id}>
              <td className={cn(!isScreenshotMode && styles.stickyBodyCell, "py-0.5 px-2")}>
                <div className="flex items-center gap-1.5">
                  <TeamLogo logoUrl={row.logo_url} teamName={row.team_name} size={16} />
                  <span className="whitespace-nowrap hidden sm:inline" data-screenshot-label="true">{row.team_name}</span>
                </div>
              </td>
              <td style={{ ...CELL_STYLE, minWidth: "3.4rem" }}>
                <Tile
                  value={cfp > 0 ? `${cfp.toFixed(1)}%` : " "}
                  delta={hasCalculated ? cfp - cfpPct(row.seeds_current) : null}
                  suffix="%"
                />
              </td>
              <td style={{ ...CELL_STYLE, minWidth: "2.8rem" }}>
                <Tile
                  value={avg != null ? avg.toFixed(1) : "–"}
                  delta={hasCalculated && avg != null && row.avg_seed_current != null ? avg - row.avg_seed_current : null}
                  lowerIsBetter
                />
              </td>
              {SEEDS.map((seed) => {
                const value = seeds[seed - 1] ?? 0;
                return (
                  <td key={seed} style={{ ...CELL_STYLE, minWidth: "2.8rem" }}>
                    <Tile
                      value={value > 0 ? value.toFixed(1) : " "}
                      delta={hasCalculated ? value - (row.seeds_current[seed - 1] ?? 0) : null}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
