"use client";

import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";
import type { SeedTeam } from "@/types/basketball";
import { useEffect, useMemo, useState } from "react";
import styles from "./BballSeedCeilingFloor.module.css";
import { resizedLogoSrc } from "@/lib/logo-src";
import { isTooLightOnWhite } from "@/lib/color-utils";

interface BballSeedCeilingFloorProps {
  seedData: SeedTeam[];
  maxHeight?: number;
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

interface PieChartProps {
  cx: number;
  cy: number;
  radius: number;
  percentage: number;
}

function PieChart({ cx, cy, radius, percentage }: PieChartProps) {
  // Percentage is already 0-100 from parent calculation
  const inTournament = Math.max(0, Math.min(percentage, 100));

  // All blue (100% in tournament) - use dark blue from color-utils
  if (inTournament >= 99.5) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="rgb(24, 98, 123)"
        stroke="#1f2937"
        strokeWidth={1}
      />
    );
  }

  // All yellow (0% in tournament) - use dark yellow from color-utils
  if (inTournament <= 0.5) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="rgb(255, 230, 113)"
        stroke="#1f2937"
        strokeWidth={1}
      />
    );
  }

  // Split pie: blue for in-tournament, yellow for out
  // Convert percentage to angle (0-360 degrees), starting from top
  const blueAngle = (inTournament / 100) * 360;

  // Start angle at top (-90 degrees in standard math notation)
  const startAngleRad = -90 * (Math.PI / 180);
  const endAngleRad = (blueAngle - 90) * (Math.PI / 180);

  // Start point (top of circle)
  const startX = cx + radius * Math.cos(startAngleRad);
  const startY = cy + radius * Math.sin(startAngleRad);

  // End point of blue arc
  const endX = cx + radius * Math.cos(endAngleRad);
  const endY = cy + radius * Math.sin(endAngleRad);

  // Determine if arc should be large (> 180 degrees)
  const largeArcFlag = blueAngle > 180 ? 1 : 0;

  return (
    <g>
      {/* Blue slice (in tournament) - dark blue from SeedTable */}
      <path
        d={`M ${cx} ${cy} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`}
        fill="rgb(24, 98, 123)"
        stroke="#1f2937"
        strokeWidth={0.5}
      />

      {/* Yellow slice (out of tournament) - dark yellow from SeedTable */}
      <path
        d={`M ${cx} ${cy} L ${endX} ${endY} A ${radius} ${radius} 0 ${1 - largeArcFlag} 1 ${startX} ${startY} Z`}
        fill="rgb(255, 230, 113)"
        stroke="#1f2937"
        strokeWidth={0.5}
      />
    </g>
  );
}

export default function BballSeedCeilingFloor({
  seedData,
  maxHeight = 700,
}: BballSeedCeilingFloorProps) {
  const { isMobile } = useResponsive();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  // Match FootballBoxWhiskerChart's axis label treatment (§8c/§9h): a
  // slate tick color and a slightly darker/lighter axis-title color, each
  // with a dark-mode counterpart, rather than the flat #333/#6b7280 this
  // chart used to hardcode (which read fine in light mode but had no
  // contrast against a dark card).
  const axisLineColor = isDark ? "#94a3b8" : "#334155";
  const axisLabelColor = isDark ? "#cbd5e1" : "#334155";
  const axisCaptionColor = isDark ? "#94a3b8" : "#6b7280";

  const xAxisLabels: string[] = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "F4O",
    "N4O",
    "Out",
  ];

  const sortedTeams = useMemo(() => {
    return [...seedData].sort(
      (a, b) => (b.tournament_bid_pct || 0) - (a.tournament_bid_pct || 0)
    );
  }, [seedData]);

  // Mobile: smaller sizing, desktop: original sizing
  const teamRowHeight = isMobile ? 24 : 32;
  const logoSize = isMobile ? 20 : 28;
  const pieChartRadius = isMobile ? 7 : 10;
  const logoPieGap = 6;

  const totalTeamHeight = sortedTeams.length * teamRowHeight;
  const contentHeight = totalTeamHeight + 20;

  // Reduce left padding on mobile
  const chartPaddingLeft = isMobile ? 60 : 80;
  const chartPadding = {
    top: 10,
    right: isMobile ? 40 : 100,
    bottom: 100,
    left: chartPaddingLeft,
  };

  // Mobile: narrower chart, desktop: wider chart
  const chartWidth = isMobile ? 700 : 1200;
  const width = chartWidth + chartPadding.left + chartPadding.right;

  const xScale = chartWidth / xAxisLabels.length;

  // Position logo and pie chart on the left side
  const logoX = isMobile ? 5 : 10;
  const pieCenterX = logoX + logoSize + logoPieGap + pieChartRadius;

  const seedToXPosition = (
    seed: number | string | null | undefined
  ): number | null => {
    if (seed === null || seed === undefined) return null;
    const seedNum = seedToNumeric(seed);
    if (seedNum > 19) return null;

    let index: number;
    if (seedNum <= 16) {
      index = seedNum - 1;
    } else if (seedNum === 17) {
      index = 16;
    } else if (seedNum === 18) {
      index = 17;
    } else if (seedNum === 19) {
      index = 18;
    } else {
      return null;
    }

    return chartPadding.left + (index + 0.5) * xScale;
  };

  const getYPosition = (index: number): number => {
    return chartPadding.top + (index + 0.5) * teamRowHeight;
  };

  return (
    <div
      className={styles.card}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        position: "relative",
      }}
    >
      {/* Main chart container */}
      <div
        className={styles.surface}
        style={{
          display: isMobile ? "flex" : "block",
          overflowY:
            sortedTeams.length > (isMobile ? 12 : 20) ? "auto" : "visible",
          overflowX: isMobile ? "hidden" : "auto",
          maxHeight: maxHeight,
          width: "100%",
          scrollbarGutter: "stable",
        }}
      >
        {/* Fixed left side on mobile - logos and pie charts only */}
        {isMobile && (
          <svg
            width={chartPaddingLeft}
            height={contentHeight}
            className={cn(styles.surface, styles.axisDivider)}
            style={{
              display: "block",
              flexShrink: 0,
              position: "sticky",
              left: 0,
              zIndex: 5,
              borderRight: "1px solid",
            }}
          >
            {/* Y-axis: team logos and pie charts */}
            {sortedTeams.map((team, index) => {
              const yPos = getYPosition(index);

              return (
                <g key={`team-label-${team.team_id}`}>
                  {/* Team logo */}
                  {team.logo_url && (
                    <image
                      href={resizedLogoSrc(team.logo_url, 28)}
                      x={logoX}
                      y={yPos - logoSize / 2}
                      width={logoSize}
                      height={logoSize}
                    />
                  )}

                  {/* Tournament bid pie chart */}
                  {team.tournament_bid_pct !== undefined && (
                    <PieChart
                      cx={pieCenterX}
                      cy={yPos}
                      radius={pieChartRadius}
                      percentage={
                        team.tournament_bid_pct && team.tournament_bid_pct <= 1
                          ? team.tournament_bid_pct * 100
                          : team.tournament_bid_pct || 0
                      }
                    />
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {/* Scrollable chart area */}
        <div
          style={{
            overflowX: "auto",
            overflowY: "hidden",
            flex: isMobile ? 1 : "none",
            scrollbarGutter: "stable",
          }}
        >
          <svg
            width={isMobile ? chartWidth + chartPadding.right : width}
            height={contentHeight}
            className={styles.surface}
            style={{
              display: "block",
              minWidth: isMobile ? "auto" : "100%",
            }}
          >
            {/* X-axis */}
            <line
              x1={isMobile ? 0 : chartPadding.left}
              y1={chartPadding.top + totalTeamHeight}
              x2={
                isMobile
                  ? chartWidth + chartPadding.right
                  : chartPadding.left + chartWidth
              }
              y2={chartPadding.top + totalTeamHeight}
              stroke={axisLineColor}
              strokeWidth={2}
            />

            {/* Y-axis - only on desktop */}
            {!isMobile && (
              <line
                x1={chartPadding.left}
                y1={chartPadding.top}
                x2={chartPadding.left}
                y2={chartPadding.top + totalTeamHeight}
                stroke={axisLineColor}
                strokeWidth={2}
              />
            )}

            {/* Y-axis: team logos and pie charts - only on desktop */}
            {!isMobile &&
              sortedTeams.map((team, index) => {
                const yPos = getYPosition(index);

                return (
                  <g key={`team-label-${team.team_id}`}>
                    {/* Team logo */}
                    {team.logo_url && (
                      <image
                        href={resizedLogoSrc(team.logo_url, 28)}
                        x={logoX}
                        y={yPos - logoSize / 2}
                        width={logoSize}
                        height={logoSize}
                      />
                    )}

                    {/* Tournament bid pie chart */}
                    {team.tournament_bid_pct !== undefined && (
                      <PieChart
                        cx={pieCenterX}
                        cy={yPos}
                        radius={pieChartRadius}
                        percentage={
                          team.tournament_bid_pct &&
                          team.tournament_bid_pct <= 1
                            ? team.tournament_bid_pct * 100
                            : team.tournament_bid_pct || 0
                        }
                      />
                    )}
                  </g>
                );
              })}

            {/* Box whisker plots */}
            {sortedTeams.map((team, teamIndex) => {
              const yPos = getYPosition(teamIndex);
              const primaryColor = team.primary_color || "#1a1a1a";
              const boxFillColor = primaryColor;
              const secondaryColor = team.secondary_color || primaryColor;
              // Light mode: a secondary color too light to see on white keeps
              // its own color, with a black outline drawn underneath (a wider
              // black copy of the whiskers and box edge). Dark mode keeps it as is.
              const outlineWhiskers = !isDark && isTooLightOnWhite(secondaryColor);
              const whiskerStrokeColor = secondaryColor;
              const medianLineColor = secondaryColor;

              const boxHeight = isMobile ? 10 : 14;

              const minX = seedToXPosition(team.seed_min);
              const q25X = seedToXPosition(team.seed_q25);
              const medianX = seedToXPosition(team.seed_median);
              const q75X = seedToXPosition(team.seed_q75);
              const maxX = seedToXPosition(team.seed_max);

              if (minX === null || maxX === null) return null;

              const q25Pos = q25X ?? minX;
              const medianPos = medianX ?? minX;
              const q75Pos = q75X ?? maxX;

              // Adjust X positions for mobile (remove left padding since it's in fixed column)
              const adjustedMinX = isMobile ? minX - chartPadding.left : minX;
              const adjustedQ25Pos = isMobile
                ? q25Pos - chartPadding.left
                : q25Pos;
              const adjustedMedianPos = isMobile
                ? medianPos - chartPadding.left
                : medianPos;
              const adjustedQ75Pos = isMobile
                ? q75Pos - chartPadding.left
                : q75Pos;
              const adjustedMaxX = isMobile ? maxX - chartPadding.left : maxX;

              return (
                <g key={`box-whisker-${team.team_id}`} opacity={0.85}>
                  {outlineWhiskers && (
                    <g stroke="#000000" fill="none">
                      <line
                        x1={adjustedMinX}
                        y1={yPos}
                        x2={adjustedMaxX}
                        y2={yPos}
                        strokeWidth={(isMobile ? 1.5 : 2) + 2}
                      />
                      <line
                        x1={adjustedMinX}
                        y1={yPos - boxHeight / 3}
                        x2={adjustedMinX}
                        y2={yPos + boxHeight / 3}
                        strokeWidth={(isMobile ? 1.5 : 2) + 2}
                      />
                      <line
                        x1={adjustedMaxX}
                        y1={yPos - boxHeight / 3}
                        x2={adjustedMaxX}
                        y2={yPos + boxHeight / 3}
                        strokeWidth={(isMobile ? 1.5 : 2) + 2}
                      />
                      <rect
                        x={Math.min(adjustedQ25Pos, adjustedQ75Pos)}
                        y={yPos - boxHeight / 2}
                        width={Math.max(
                          Math.abs(adjustedQ75Pos - adjustedQ25Pos),
                          2
                        )}
                        height={boxHeight}
                        strokeWidth={(isMobile ? 1 : 1.5) + 2}
                      />
                    </g>
                  )}
                  {/* Whisker line (min to max) */}
                  <line
                    x1={adjustedMinX}
                    y1={yPos}
                    x2={adjustedMaxX}
                    y2={yPos}
                    stroke={whiskerStrokeColor}
                    strokeWidth={isMobile ? 1.5 : 2}
                  />

                  {/* Left whisker cap */}
                  <line
                    x1={adjustedMinX}
                    y1={yPos - boxHeight / 3}
                    x2={adjustedMinX}
                    y2={yPos + boxHeight / 3}
                    stroke={whiskerStrokeColor}
                    strokeWidth={isMobile ? 1.5 : 2}
                  />

                  {/* Right whisker cap */}
                  <line
                    x1={adjustedMaxX}
                    y1={yPos - boxHeight / 3}
                    x2={adjustedMaxX}
                    y2={yPos + boxHeight / 3}
                    stroke={whiskerStrokeColor}
                    strokeWidth={isMobile ? 1.5 : 2}
                  />

                  {/* Box (Q1 to Q3) */}
                  <rect
                    x={Math.min(adjustedQ25Pos, adjustedQ75Pos)}
                    y={yPos - boxHeight / 2}
                    width={Math.max(
                      Math.abs(adjustedQ75Pos - adjustedQ25Pos),
                      2
                    )}
                    height={boxHeight}
                    fill={boxFillColor}
                    stroke={whiskerStrokeColor}
                    strokeWidth={isMobile ? 1 : 1.5}
                  />

                  {/* Median line */}
                  <line
                    x1={adjustedMedianPos}
                    y1={yPos - boxHeight / 2}
                    x2={adjustedMedianPos}
                    y2={yPos + boxHeight / 2}
                    stroke={medianLineColor}
                    strokeWidth={isMobile ? 2 : 2.5}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Sticky bottom axis - inside scrollable container */}
      <div
        className={cn(styles.surface, styles.axisDivider)}
        style={{
          display: "flex",
          overflowX: isMobile ? "hidden" : "auto",
          borderTop: "1px solid",
          scrollbarGutter: "stable",
        }}
      >
        {/* Fixed left placeholder on mobile */}
        {isMobile && <div style={{ width: chartPaddingLeft, flexShrink: 0 }} />}

        {/* Scrollable axis area */}
        <svg
          width={isMobile ? chartWidth + chartPadding.right : width}
          height={isMobile ? 80 : 100}
          className={styles.surface}
          style={{
            display: "block",
            flex: isMobile ? 1 : "none",
          }}
        >
          {/* X-axis line */}
          <line
            x1={isMobile ? 0 : chartPadding.left}
            y1={10}
            x2={
              isMobile
                ? chartWidth + chartPadding.right
                : chartPadding.left + chartWidth
            }
            y2={10}
            stroke={axisLineColor}
            strokeWidth={2}
          />

          {/* X-axis labels and ticks */}
          {xAxisLabels.map((label: string, index: number) => {
            const xPos =
              (isMobile ? 0 : chartPadding.left) + (index + 0.5) * xScale;
            const isSpecialLabel = ["F4O", "N4O", "Out"].includes(label);

            return (
              <g key={`x-axis-sticky-${label}`}>
                <line
                  x1={xPos}
                  y1={15}
                  x2={xPos}
                  y2={25}
                  stroke={axisLineColor}
                  strokeWidth={1}
                />
                <text
                  x={xPos}
                  y={isMobile ? 40 : 50}
                  textAnchor="middle"
                  fontSize={isMobile ? 9 : 11}
                  fill={axisLabelColor}
                  fontWeight={isSpecialLabel ? "600" : "normal"}
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Label: "Projected Seed/Tournament Status" */}
          <text
            x={(isMobile ? chartWidth : chartWidth + chartPadding.left) / 2}
            y={isMobile ? 70 : 95}
            textAnchor="middle"
            fontSize={isMobile ? 11 : 12}
            fill={axisCaptionColor}
            fontWeight="500"
          >
            Projected Seed/Tournament Status
          </text>

          {/* Label: "In Tourney Probability" - positioned above pie chart area */}
          {!isMobile && (
            <>
              <text
                x={pieCenterX}
                y={70}
                textAnchor="middle"
                fontSize={12}
                fill={axisCaptionColor}
                fontWeight="500"
              >
                In Tourney
              </text>
              <text
                x={pieCenterX}
                y={85}
                textAnchor="middle"
                fontSize={12}
                fill={axisCaptionColor}
                fontWeight="500"
              >
                Probability
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
