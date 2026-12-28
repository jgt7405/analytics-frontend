"use client";

import { useMemo } from "react";
import {
  venueProbabilities,
  type RatedTeam,
} from "@/content/datadesk/schedule-analysis/win-probability";
import RankLinesChart from "./RankLinesChart";
import { VENUES, percent } from "./rank-chart";

// Chance that the team ranked `baseRank` beats each opponent, at home, on a
// neutral floor and away.

const TICKS = [0, 0.25, 0.5, 0.75, 1];

export default function VenueWinProbabilityChart({
  teams,
  baseRank,
  season,
}: {
  teams: readonly RatedTeam[];
  baseRank: number;
  season: string;
}) {
  const [baseTeam, baseRating] = teams[baseRank - 1];
  const lines = useMemo(() => {
    const rows = teams.map(([, rating]) => venueProbabilities(baseRating, rating));
    return VENUES.map((venue) => ({ ...venue, values: rows.map((row) => row[venue.key]) }));
  }, [teams, baseRating]);

  return (
    <RankLinesChart
      teams={teams}
      baseRank={baseRank}
      lines={lines}
      ticks={TICKS}
      formatTick={(p) => `${p * 100}%`}
      formatValue={percent}
      label={`${season}: chance that No. ${baseRank} ${baseTeam} beats each team at home, on a neutral floor and away, by the opponent's composite rating rank`}
      tooltipSide="bottom"
    />
  );
}
