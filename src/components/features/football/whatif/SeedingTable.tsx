"use client";

// CFP seeding, current vs what-if: one row per team, one column per seed
// (1-12) plus average seed. Modeled on the basketball what-if's projected
// seeding table (FullStandingsTable): each cell shows the what-if % once a
// calculation has run (else current), with the change underneath. Cells use
// the heat tiles of the neighbouring CFP table (WhatIfProbTable.module.css).

import TeamLogo from "@/components/ui/TeamLogo";
import { useResponsive } from "@/hooks/useResponsive";
import { getCellColor } from "@/lib/color-utils";
import { cn } from "@/lib/utils";
import type { TitleSeedRow } from "@/types/football";
import { useMemo, useState } from "react";
import styles from "../WhatIfProbTable.module.css";

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
// Changes smaller than this (percentage points / seeds) aren't marked.
const MIN_CHANGE = 0.05;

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

function ChangeLine({ delta, digits, lowerIsBetter = false }: {
  delta: number;
  digits: number;
  lowerIsBetter?: boolean;
}) {
  const shown = Math.abs(delta) >= MIN_CHANGE;
  const good = lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <span className={cn("text-[9px] leading-none", shown ? (good ? "text-green-700" : "text-red-600") : "invisible")}>
      {shown ? `${delta > 0 ? "+" : ""}${delta.toFixed(digits)}` : " "}
    </span>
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
  const { isMobile } = useResponsive();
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

  const cellHeight = "2.35rem";
  const tile = cn(styles.heatTile, "flex flex-col items-center justify-center gap-0.5 tabular-nums", isMobile ? "text-[11px]" : "text-xs");
  const header = (key: SortKey, label: string) => (
    <th
      className={cn(styles.headerCell, sortKey === key && styles.headerCellActive, "px-1 text-center")}
      onClick={() => handleSort(key)}
    >
      {label}
    </th>
  );

  return (
    <div className={styles.card}>
      <div className={styles.scrollViewport}>
        <table className={styles.table} style={{ width: "auto" }}>
          <thead>
            <tr>
              <th
                className={cn(styles.headerCell, !isScreenshotMode && styles.stickyCell, "text-left px-2")}
                style={isScreenshotMode ? undefined : { left: 0 }}
              >
                Team
              </th>
              {header("cfp", "CFP %")}
              {header("avg", "Avg Seed")}
              {SEEDS.map((seed) => header(`s_${seed}`, ordinal(seed)))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ row, seeds, avg, cfp }) => {
              const baseCfp = cfpPct(row.seeds_current);
              return (
                <tr key={row.team_id}>
                  <td
                    className={cn(styles.teamCell, !isScreenshotMode && styles.stickyBodyCell, "px-2")}
                    style={{ height: cellHeight, ...(isScreenshotMode ? {} : { left: 0 }) }}
                  >
                    <div className="flex items-center gap-1.5">
                      <TeamLogo logoUrl={row.logo_url} teamName={row.team_name} size={isMobile ? 18 : 20} />
                      {!isMobile && <span className="whitespace-nowrap text-xs">{row.team_name}</span>}
                    </div>
                  </td>
                  <td style={{ height: cellHeight, padding: 0, minWidth: "3.6rem" }}>
                    <div className={tile} style={getCellColor(cfp)}>
                      <span>{cfp > 0 ? `${cfp.toFixed(1)}%` : " "}</span>
                      {hasCalculated && <ChangeLine delta={cfp - baseCfp} digits={1} />}
                    </div>
                  </td>
                  <td style={{ height: cellHeight, padding: 0, minWidth: "3.6rem" }}>
                    <div className={tile} style={{ backgroundColor: "var(--bg-secondary, #e2e8f0)" }}>
                      <span>{avg != null ? avg.toFixed(1) : "–"}</span>
                      {hasCalculated && avg != null && row.avg_seed_current != null && (
                        <ChangeLine delta={avg - row.avg_seed_current} digits={1} lowerIsBetter />
                      )}
                    </div>
                  </td>
                  {SEEDS.map((seed) => {
                    const value = seeds[seed - 1] ?? 0;
                    const delta = value - (row.seeds_current[seed - 1] ?? 0);
                    return (
                      <td key={seed} style={{ height: cellHeight, padding: 0, minWidth: "3.2rem" }}>
                        <div className={tile} style={getCellColor(value)}>
                          <span>{value > 0 ? value.toFixed(1) : " "}</span>
                          {hasCalculated && <ChangeLine delta={delta} digits={1} />}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
