"use client";

import { useMemo } from "react";
import {
  venueProbabilities,
  type RatedTeam,
} from "@/content/datadesk/schedule-analysis/win-probability";
import RankLinesChart from "./RankLinesChart";
import type { Venue } from "./rank-chart";

// How many percentage points the location is worth to the team ranked
// `baseRank` against each opponent, for each pair of locations.

// Not the locations' own colors: each line is a pair, not a place. Checked
// for color-blind separation and contrast on white and slate-900.
const PAIRS: ReadonlyArray<{ key: string; label: string; color: string; better: Venue; worse: Venue }> = [
  { key: "home-away", label: "Home vs. away", color: "#DB2777", better: "home", worse: "away" },
  { key: "home-neutral", label: "Home vs. neutral", color: "#2563EB", better: "home", worse: "neutral" },
  { key: "neutral-away", label: "Neutral vs. away", color: "#65A30D", better: "neutral", worse: "away" },
];

// The formula's widest possible gap is 24 points, against an equal team, so
// every season fits the same axis.
const TICKS = [0, 5, 10, 15, 20, 25];

export default function VenueGapChart({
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
    return PAIRS.map(({ key, label, color, better, worse }) => ({
      key,
      label,
      color,
      values: rows.map((row) => (row[better] - row[worse]) * 100),
    }));
  }, [teams, baseRating]);

  return (
    <RankLinesChart
      teams={teams}
      baseRank={baseRank}
      lines={lines}
      ticks={TICKS}
      formatTick={String}
      formatValue={(points) => points.toFixed(1)}
      label={`${season}: percentage points between home and away, home and neutral, and neutral and away for No. ${baseRank} ${baseTeam}, by the opponent's composite rating rank`}
      tooltipSide="top"
    />
  );
}
