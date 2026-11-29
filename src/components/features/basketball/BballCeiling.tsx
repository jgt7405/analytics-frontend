"use client";

import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";
import type { SeedTeam } from "@/types/basketball";
import Image from "next/image";
import { useEffect, useMemo } from "react";
import styles from "./BballCeiling.module.css";
import { logger } from "@/lib/logger";

interface BballCeilingProps {
  seedData: SeedTeam[];
  _maxHeight?: number;
}

const seedToNumeric = (seed: number | string | null | undefined): number => {
  if (seed === null || seed === undefined) return 20;
  if (typeof seed === "number") return seed;

  const seedStr = String(seed).toLowerCase();
  if (seedStr === "first four out") return 17;
  if (seedStr === "next four out") return 18;
  if (seedStr === "out") return 19;

  const parsed = parseInt(seedStr);
  return isNaN(parsed) ? 20 : parsed;
};

// Hover text for a team's logo. The seed endpoint sends tournament_bid_pct as
// a 0-1 fraction (older data as 0-100, as SeedTable also accepts). Whole
// percents; exactly 100% or 0% shows as such, but a rounded 100 or 0 that
// isn't certain shows as ">99%" / "<1%".
export function bidTitle(teamName: string, bidPct: number | undefined): string {
  const raw = bidPct ?? 0;
  const pct = raw <= 1 ? raw * 100 : raw;
  let label: string;
  if (pct >= 100) label = "100%";
  else if (pct <= 0) label = "0%";
  else if (pct > 99) label = ">99%";
  else if (pct < 1) label = "<1%";
  else label = `${Math.round(pct)}%`;
  return `${teamName} - ${label} tournament bid`;
}

const seedLabels: (string | number)[] = [
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  "F4O",
  "N4O",
  "Out",
];

const createCumulativeComparison =
  () =>
  (a: SeedTeam, b: SeedTeam, seedNumForComparison: number): number => {
    let aCumulative = 0;
    let bCumulative = 0;

    const accumulateTo = (team: SeedTeam, limit: number) => {
      let sum = 0;
      if (limit <= 16) {
        for (let i = 1; i <= limit; i++) {
          const distObj =
            (team.seed_distribution as
              | Record<string | number, number>
              | undefined) || {};
          const val = distObj[String(i)] ?? distObj[i] ?? 0;
          sum += typeof val === "number" ? val : 0;
        }
      } else if (limit === 17) {
        for (let i = 1; i <= 16; i++) {
          const distObj =
            (team.seed_distribution as
              | Record<string | number, number>
              | undefined) || {};
          const val = distObj[String(i)] ?? distObj[i] ?? 0;
          sum += typeof val === "number" ? val : 0;
        }
        const ffo =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["First Four Out"] ?? 0;
        sum += typeof ffo === "number" ? ffo : 0;
      } else if (limit === 18) {
        for (let i = 1; i <= 16; i++) {
          const distObj =
            (team.seed_distribution as
              | Record<string | number, number>
              | undefined) || {};
          const val = distObj[String(i)] ?? distObj[i] ?? 0;
          sum += typeof val === "number" ? val : 0;
        }
        const ffo =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["First Four Out"] ?? 0;
        sum += typeof ffo === "number" ? ffo : 0;
        const nfo =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["Next Four Out"] ?? 0;
        sum += typeof nfo === "number" ? nfo : 0;
      } else {
        for (let i = 1; i <= 16; i++) {
          const distObj =
            (team.seed_distribution as
              | Record<string | number, number>
              | undefined) || {};
          const val = distObj[String(i)] ?? distObj[i] ?? 0;
          sum += typeof val === "number" ? val : 0;
        }
        const ffo =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["First Four Out"] ?? 0;
        sum += typeof ffo === "number" ? ffo : 0;
        const nfo =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["Next Four Out"] ?? 0;
        sum += typeof nfo === "number" ? nfo : 0;
        const out =
          (
            team.seed_distribution as
              | Record<string | number, number>
              | undefined
          )?.["Out"] ?? 0;
        sum += typeof out === "number" ? out : 0;
      }
      return sum;
    };

    aCumulative = accumulateTo(a, seedNumForComparison);
    bCumulative = accumulateTo(b, seedNumForComparison);

    if (Math.abs(aCumulative - bCumulative) > 0.01) {
      return bCumulative - aCumulative;
    }

    return (a.team_name || "").localeCompare(b.team_name || "");
  };

export default function BballCeiling({
  seedData,
  _maxHeight = 700,
}: BballCeilingProps) {
  void _maxHeight;

  useEffect(() => {
    logger.debug("📊 BballCeiling rendered - displaying component");
  }, []);

  const { isMobile } = useResponsive();

  const logoSize = isMobile ? 24 : 28;
  const gapBetweenLogos = 2;
  const seedLabelWidth = isMobile ? 35 : 40;
  const paddingHorizontal = isMobile ? 4 : 6;
  const maxLogosPerRow = 6;
  const baseRowHeight = logoSize + 6;

  const seedColumnWidth =
    seedLabelWidth +
    paddingHorizontal * 2 +
    6 * logoSize +
    5 * gapBetweenLogos +
    5;

  const teamsBySeedCeiling = useMemo(() => {
    const grouped: Record<string | number, typeof seedData> = {};

    seedLabels.forEach((label) => {
      grouped[label] = [];
    });

    if (!seedData || seedData.length === 0) {
      return grouped;
    }

    seedData.forEach((team) => {
      const seedMin = team.seed_min;
      const seedNum = seedToNumeric(seedMin);

      let label: string | number;
      if (seedNum <= 16) {
        label = seedNum;
      } else if (seedNum === 17) {
        label = "F4O";
      } else if (seedNum === 18) {
        label = "N4O";
      } else {
        label = "Out";
      }

      const groupArray = grouped[label];
      groupArray.push(team);
    });

    const compareTeams = createCumulativeComparison();

    seedLabels.forEach((seedLabel) => {
      const teamsInGroup = grouped[seedLabel] || [];

      let seedNumForComparison: number;
      if (typeof seedLabel === "number") {
        seedNumForComparison = seedLabel;
      } else if (seedLabel === "F4O") {
        seedNumForComparison = 17;
      } else if (seedLabel === "N4O") {
        seedNumForComparison = 18;
      } else {
        seedNumForComparison = 19;
      }

      teamsInGroup.sort((a, b) => compareTeams(a, b, seedNumForComparison));
    });

    return grouped;
  }, [seedData]);

  const teamsBySeedFloor = useMemo(() => {
    const grouped: Record<string | number, typeof seedData> = {};

    seedLabels.forEach((label) => {
      grouped[label] = [];
    });

    if (!seedData || seedData.length === 0) {
      return grouped;
    }

    seedData.forEach((team) => {
      const seedMax = team.seed_max;
      const seedNum = seedToNumeric(seedMax);

      let label: string | number;
      if (seedNum <= 16) {
        label = seedNum;
      } else if (seedNum === 17) {
        label = "F4O";
      } else if (seedNum === 18) {
        label = "N4O";
      } else {
        label = "Out";
      }

      const groupArray = grouped[label];
      groupArray.push(team);
    });

    const compareTeams = createCumulativeComparison();

    seedLabels.forEach((seedLabel) => {
      const teamsInGroup = grouped[seedLabel] || [];

      let seedNumForComparison: number;
      if (typeof seedLabel === "number") {
        seedNumForComparison = seedLabel;
      } else if (seedLabel === "F4O") {
        seedNumForComparison = 17;
      } else if (seedLabel === "N4O") {
        seedNumForComparison = 18;
      } else {
        seedNumForComparison = 19;
      }

      teamsInGroup.sort((a, b) => compareTeams(a, b, seedNumForComparison));
    });

    return grouped;
  }, [seedData]);

  const rowHeightsBySeed = useMemo(() => {
    const calculateRowsNeeded = (teamCount: number) => {
      if (teamCount === 0) return 1;
      return Math.ceil(teamCount / maxLogosPerRow);
    };

    const getRowHeight = (teamCount: number) => {
      const rowsNeeded = calculateRowsNeeded(teamCount);
      return baseRowHeight + (rowsNeeded - 1) * (logoSize + gapBetweenLogos);
    };

    const heights: Record<string | number, number> = {};

    seedLabels.forEach((label) => {
      const ceilingTeams = teamsBySeedCeiling[label] || [];
      const floorTeams = teamsBySeedFloor[label] || [];

      const ceilingHeight = getRowHeight(ceilingTeams.length);
      const floorHeight = getRowHeight(floorTeams.length);

      heights[label] = Math.max(ceilingHeight, floorHeight);
    });

    return heights;
  }, [
    teamsBySeedCeiling,
    teamsBySeedFloor,
    logoSize,
    gapBetweenLogos,
    baseRowHeight,
    maxLogosPerRow,
  ]);

  const renderTeamRow = (
    label: string | number,
    ceilingTeams: SeedTeam[],
    fixedHeight: number
  ) => {
    const floorTeams = teamsBySeedFloor[label] || [];
    const seedLabelDisplay =
      label === "F4O"
        ? "F4O"
        : label === "N4O"
          ? "N4O"
          : label === "Out"
            ? "Out"
            : label;

    return (
      <div
        key={`seed-${label}`}
        style={{
          display: "contents",
        }}
      >
        {/* Ceiling side */}
        <div
          className={styles.seedRow}
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: gapBetweenLogos,
            paddingLeft: paddingHorizontal,
            paddingRight: paddingHorizontal,
            paddingTop: 4,
            paddingBottom: 2,
            minHeight: fixedHeight,
            boxSizing: "border-box",
          }}
        >
          <div
            className={styles.seedLabel}
            style={{
              width: seedLabelWidth,
              flexShrink: 0,
              fontSize: isMobile ? "12px" : "13px",
              textAlign: "center",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            {seedLabelDisplay}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: gapBetweenLogos,
              flexWrap: "wrap",
              boxSizing: "border-box",
              flex: 1,
              minWidth: 0,
              maxWidth: 6 * logoSize + 5 * gapBetweenLogos,
              marginTop: 2,
            }}
          >
            {ceilingTeams.map((team) => (
              <div key={`team-${team.team_id}`}>
                {team.logo_url && (
                  <Image
                    src={team.logo_url}
                    alt={team.team_name}
                    width={logoSize}
                    height={logoSize}
                    style={{
                      width: logoSize,
                      height: logoSize,
                      objectFit: "contain",
                    }}
                    title={bidTitle(team.team_name, team.tournament_bid_pct)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Divider line */}
        <div
          className={cn(styles.divider, styles.seedRow)}
          style={{
            width: "1px",
            minHeight: fixedHeight,
            boxSizing: "border-box",
          }}
        />

        {/* Floor side */}
        <div
          className={styles.seedRow}
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: gapBetweenLogos,
            paddingLeft: paddingHorizontal,
            paddingRight: paddingHorizontal,
            paddingTop: 4,
            paddingBottom: 2,
            minHeight: fixedHeight,
            boxSizing: "border-box",
          }}
        >
          <div
            className={styles.seedLabel}
            style={{
              width: seedLabelWidth,
              flexShrink: 0,
              fontSize: isMobile ? "12px" : "13px",
              textAlign: "center",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            {seedLabelDisplay}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: gapBetweenLogos,
              flexWrap: "wrap",
              boxSizing: "border-box",
              flex: 1,
              minWidth: 0,
              maxWidth: 6 * logoSize + 5 * gapBetweenLogos,
              marginTop: 2,
            }}
          >
            {floorTeams.map((team) => (
              <div key={`team-${team.team_id}`}>
                {team.logo_url && (
                  <Image
                    src={team.logo_url}
                    alt={team.team_name}
                    width={logoSize}
                    height={logoSize}
                    style={{
                      width: logoSize,
                      height: logoSize,
                      objectFit: "contain",
                    }}
                    title={bidTitle(team.team_name, team.tournament_bid_pct)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      data-component-type="bball-ceiling"
      // Image exports end at this fit-content card, not the page-wide section.
      data-screenshot-fit-content="true"
      className={styles.card}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "fit-content",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Header row */}
      <div
        className={styles.headerRow}
        style={{
          display: "grid",
          gridTemplateColumns: `${seedColumnWidth}px 1px ${seedColumnWidth}px`,
          width: "fit-content",
          paddingLeft: paddingHorizontal,
          paddingRight: paddingHorizontal,
          paddingTop: 12,
          paddingBottom: 8,
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <div
          className={styles.headerLabel}
          style={{
            fontSize: isMobile ? "12px" : "14px",
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Ceiling
        </div>
        <div style={{ width: "1px" }} />
        <div
          className={styles.headerLabel}
          style={{
            fontSize: isMobile ? "12px" : "14px",
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Floor
        </div>
      </div>

      {/* Content grid - 3 columns: ceiling, divider, floor */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `${seedColumnWidth}px 1px ${seedColumnWidth}px`,
          width: "fit-content",
          flex: 1,
          boxSizing: "border-box",
          overflow: "auto",
          gap: 0,
        }}
      >
        {/* All seed rows using CSS grid with display: contents */}
        {seedLabels.map((label) => {
          const ceilingTeams = teamsBySeedCeiling[label] || [];
          const fixedHeight = rowHeightsBySeed[label];
          return renderTeamRow(label, ceilingTeams, fixedHeight);
        })}
      </div>

      {/* Explanation text */}
      <div
        className={styles.explainer}
        style={{
          marginTop: 12,
          marginLeft: paddingHorizontal,
          marginRight: paddingHorizontal,
          marginBottom: 12,
          fontSize: isMobile ? "11px" : "12px",
          lineHeight: "1.4",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <div style={{ marginBottom: 6 }}>
          Ceiling: Teams with that seed or better in at least 5% of 1,000 full
          season simulations.
        </div>
        <div style={{ marginBottom: 6 }}>
          Floor: Teams with that seed or better in at least 95% of 1,000 full
          season simulations.
        </div>
        <div>F4O = First Four Out; N4O = Next 4 Out.</div>
      </div>
    </div>
  );
}
