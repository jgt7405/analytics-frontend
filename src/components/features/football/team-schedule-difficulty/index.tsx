"use client";

// Football team schedule difficulty: where each of the team's games falls
// in the distribution of games of the chosen comparison group, by the win
// probability of a #12-rated team (Sagarin). Filters on top, chart
// (DifficultyChart) with a hover tooltip (GameTooltip), summary below
// (StatsSummary). The calculations are in data.ts.

import { teamPagePathFromRoute } from "@/components/ui/TeamLogo";
import { useHoverOrTapTooltip } from "@/hooks/useHoverOrTapTooltip";
import { useResponsive } from "@/hooks/useResponsive";
import type { FootballPostseasonGame } from "@/hooks/useFootballTeam";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CHART_WIDTH_DESKTOP,
  CHART_WIDTH_MOBILE,
  COMPARISON_OPTIONS,
  GAME_OPTIONS,
  POSTSEASON_OPTIONS,
  CHART_HEIGHT,
} from "./constants";
import {
  comparisonGames,
  computePercentiles,
  computeTeamStats,
  filterDescription,
  filterTeamGames,
  gameRank,
  layoutGames,
  positionGames,
  withPostseason,
} from "./data";
import { resizedLogoSrc } from "@/lib/logo-src";
import DifficultyChart from "./DifficultyChart";
import FilterGroup from "./FilterGroup";
import GameTooltip from "./GameTooltip";
import StatsSummary from "./StatsSummary";
import type {
  AllScheduleGame,
  ComparisonFilter,
  FootballTeamGame,
  GameFilter,
  PositionedGame,
  PostseasonFilter,
} from "./types";

interface FootballTeamScheduleDifficultyProps {
  schedule: FootballTeamGame[];
  allScheduleData: AllScheduleGame[];
  /** The team's bowl and CFP games. */
  postseason?: FootballPostseasonGame[];
  /** Every team's bowl and CFP games, for the comparison group. */
  allPostseasonData?: AllScheduleGame[];
  teamConference?: string;
  logoUrl?: string;
  teamColor?: string;
}

const NO_POSTSEASON: FootballPostseasonGame[] = [];
const NO_LEAGUE_POSTSEASON: AllScheduleGame[] = [];

export default function FootballTeamScheduleDifficulty({
  schedule: regularSchedule,
  allScheduleData: allRegularData,
  postseason = NO_POSTSEASON,
  allPostseasonData = NO_LEAGUE_POSTSEASON,
  teamConference,
  logoUrl: _logoUrl,
  teamColor,
}: FootballTeamScheduleDifficultyProps) {
  const [comparisonFilter, setComparisonFilter] = useState<ComparisonFilter>("all_fbs");
  const [gameFilter, setGameFilter] = useState<GameFilter>("all");
  const [postseasonFilter, setPostseasonFilter] = useState<PostseasonFilter>("exclude");
  const {
    active: hoveredGame,
    pinned: tooltipPinned,
    close: closeTooltip,
    rootRef: tooltipRootRef,
    markHandlers,
  } = useHoverOrTapTooltip<PositionedGame>(
    (a, b) => a.opponent === b.opponent && a.date === b.date,
  );
  const router = useRouter();
  const pathname = usePathname();
  // FCS opponents (sagarin_rank 999) have no team page: clicking one used
  // to push a URL that 404s (seen 2026-12-09, Arizona State -> Morgan State).
  const hasTeamPage = (game: FootballTeamGame) => game.sagarin_rank !== 999;
  const navigateToOpponent = (game: FootballTeamGame) => {
    if (!hasTeamPage(game)) return;
    const path = teamPagePathFromRoute(pathname, game.opponent);
    if (path) router.push(path);
  };

  // Phone layout at 768 px and below (useResponsive's isMobile is < 768).
  const { width, isHydrated } = useResponsive();
  const isMobile = isHydrated && width <= 768;
  const CHART_WIDTH = isMobile ? CHART_WIDTH_MOBILE : CHART_WIDTH_DESKTOP;

  // Nothing to include before the bowls are set, or in archived seasons.
  const hasPostseason = postseason.length > 0 || allPostseasonData.length > 0;
  const includePostseason = hasPostseason && postseasonFilter === "include";
  const schedule = useMemo(
    () => (includePostseason ? withPostseason(regularSchedule, postseason) : regularSchedule),
    [includePostseason, regularSchedule, postseason],
  );
  const allScheduleData = useMemo(
    () => (includePostseason ? [...allRegularData, ...allPostseasonData] : allRegularData),
    [includePostseason, allRegularData, allPostseasonData],
  );

  const teamGames = useMemo(
    () => filterTeamGames(schedule, allScheduleData, gameFilter),
    [schedule, gameFilter, allScheduleData],
  );
  const comparisonDataset = useMemo(
    () => comparisonGames(allScheduleData, comparisonFilter, teamConference, gameFilter),
    [allScheduleData, comparisonFilter, teamConference, gameFilter],
  );
  const percentiles = useMemo(() => computePercentiles(comparisonDataset), [comparisonDataset]);
  const teamGamePositions = useMemo(
    () => positionGames(teamGames, percentiles),
    [teamGames, percentiles],
  );
  const positionedGames = useMemo(() => layoutGames(teamGamePositions), [teamGamePositions]);
  const teamStats = useMemo(() => computeTeamStats(teamGames), [teamGames]);
  const description = filterDescription(comparisonFilter, teamConference);

  // Centered on the chart, under the logo - or above it in the lower half,
  // so it stays on the chart. Coordinates are the chart's (see the wrapper
  // around DifficultyChart): measuring from this component's top, as before,
  // put it ~180 px too high, over the filters and the logos being tapped.
  const tooltipPosition = hoveredGame
    ? { y: hoveredGame.adjustedY, above: hoveredGame.adjustedY > CHART_HEIGHT * 0.55 }
    : { y: 0, above: false };

  return (
    <div className="w-full relative" ref={tooltipRootRef} onClick={closeTooltip}>
      {_logoUrl && (
        <div
          className="absolute z-10"
          style={{
            top: "-30px",
            right: "0px",
            width: isMobile ? "24px" : "32px",
            height: isMobile ? "24px" : "32px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resizedLogoSrc(_logoUrl, 32)}
            alt="Team logo"
            style={{
              width: isMobile ? "24px" : "32px",
              height: isMobile ? "24px" : "32px",
              objectFit: "contain",
              opacity: 0.8,
            }}
          />
        </div>
      )}
      <div className="mb-4 space-y-3" onClick={(e) => e.stopPropagation()}>
        <FilterGroup
          label="Compare against:"
          options={COMPARISON_OPTIONS}
          selected={comparisonFilter}
          onSelect={setComparisonFilter}
          isMobile={isMobile}
          wrap
        />
        <FilterGroup
          label="Show games:"
          options={GAME_OPTIONS}
          selected={gameFilter}
          onSelect={setGameFilter}
          isMobile={isMobile}
        />
        {hasPostseason && (
          <FilterGroup
            label="Postseason:"
            options={POSTSEASON_OPTIONS}
            selected={postseasonFilter}
            onSelect={setPostseasonFilter}
            isMobile={isMobile}
          />
        )}
      </div>

      <div className="relative mx-auto" style={{ width: CHART_WIDTH }}>
        <DifficultyChart
          chartWidth={CHART_WIDTH}
          percentiles={percentiles}
          positionedGames={positionedGames}
          markHandlers={(game) =>
            markHandlers(game, () => navigateToOpponent(game))
          }
        />

        {hoveredGame && (
          <GameTooltip
            game={hoveredGame}
            position={tooltipPosition}
            rank={gameRank(comparisonDataset, hoveredGame)}
            filterDescription={description}
            pinned={tooltipPinned}
            onClose={closeTooltip}
            onOpenTeam={
              hasTeamPage(hoveredGame)
                ? () => navigateToOpponent(hoveredGame)
                : undefined
            }
          />
        )}
      </div>

      <StatsSummary
        teamStats={teamStats}
        teamColor={teamColor}
        teamGameCount={teamGames.length}
        comparisonGameCount={comparisonDataset.length}
        filterDescription={description}
      />
    </div>
  );
}
