"use client";

// Basketball standings page = shared StandingsContent + basketball config.
// Serves both the current page and the [season] archive page (via the
// season prop). Implementation: components/features/shared/StandingsContent.

import StandingsContent, {
  StandingsContentConfig,
} from "@/components/features/shared/StandingsContent";
import BballFirstPlaceHistoryChart from "@/components/features/basketball/BballFirstPlaceHistoryChart";
import BballStandingsHistoryChart from "@/components/features/basketball/BballStandingsHistoryChart";
import BballStandingsProgressionTable from "@/components/features/basketball/BballStandingsProgressionTable";
import StandingsTable from "@/components/features/basketball/StandingsTable";
import StandingsTableNoTies from "@/components/features/basketball/StandingsTableNoTies";
import { useBballStandingsHistory } from "@/hooks/useBballStandingsHistory";
import { useStandings } from "@/hooks/useStandings";
import { getBasketballSeasonLabel } from "@/lib/chartDateRange";
import type { Standing, StandingsApiResponse } from "@/types/basketball";
import { conferenceLabels } from "@/lib/display-names";

const KNOWN_CONFERENCES = [
  "Big 12",
  "SEC",
  "Big Ten",
  "ACC",
  "Pac-12",
  "Big East",
  "Mountain West",
  "American",
  "Atlantic 10",
  "WCC",
  "West Coast",
  "Conference USA",
  "MAC",
  "Sun Belt",
  "WAC",
  "Ivy League",
  "Patriot League",
  "MAAC",
  "CAA",
  "Horizon League",
  "Summit League",
  "Southland",
  "Big Sky",
  "America East",
  "NEC",
  "MEAC",
  "SWAC",
  // Display names (src/config/display-names.ts), e.g. "SoCon", "UAC".
  ...conferenceLabels("basketball"),
];

const SIM_BLURB =
  "1,000 season simulations using composite ratings based on kenpom, barttorvik and evanmiya.";

// Basketball seasons span the new year: label "2025-26", window 10/30 through
// today (capped at 3/22).
// The April boundary now lives in chartDateRange so every basketball page
// derives the same label; prefer the standings timestamp, then the history
// max date, then today.
const computeCurrentSeason = (
  standingsData: Standing[] | undefined,
  historyMaxDate: string | undefined,
): string => {
  const firstTeam = standingsData?.[0] as
    | (Standing & { updated_at?: string; version_date?: string })
    | undefined;
  const timestamp = firstTeam?.updated_at || firstTeam?.version_date;

  if (timestamp) {
    const dataDate = new Date(timestamp);
    if (!isNaN(dataDate.getTime())) {
      return getBasketballSeasonLabel(dataDate);
    }
  }

  return getBasketballSeasonLabel(historyMaxDate);
};

// Timeline/first-place item types come from the history hook's response.
type HistoryData = NonNullable<
  ReturnType<typeof useBballStandingsHistory>["data"]
>;
type TimelineItem = NonNullable<HistoryData["timeline_data"]>[number];
type FirstPlaceItem = NonNullable<HistoryData["first_place_data"]>[number];

const BASKETBALL_STANDINGS: StandingsContentConfig<
  Standing,
  TimelineItem,
  FirstPlaceItem
> = {
  sport: "basketball",
  pageId: "standings",
  hidePageTitle: true,
  historyTitleInCard: true,
  firstPlaceTitleInCard: true,
  resolveInitialConference: (conf) =>
    KNOWN_CONFERENCES.includes(conf) ? conf : "Big 12",
  useStandingsData: useStandings,
  useHistoryData: useBballStandingsHistory,
  computeCurrentSeason,
  seasonWindow: (seasonYear) => ({
    start: `${seasonYear}-10-30`,
    end: `${seasonYear + 1}-03-15`,
  }),
  StandingsTable,
  NoTiesTable: StandingsTableNoTies,
  HistoryChart: BballStandingsHistoryChart,
  FirstPlaceChart: BballFirstPlaceHistoryChart,
  ProgressionTable: BballStandingsProgressionTable,
  noTiesHeading: "Projected Conference Tournament Seeding",
  noTiesPageTitle:
    "Projected Conference Tournament Seeding (breaking all ties)",
  noTiesShareTitle: "Conference Tournament Seeding",
  errorFallbackMessage: "Failed to load standings data",
  explainers: {
    standings: [
      `Probabilities from ${SIM_BLURB}`,
      "Shows likelihood of finishing in each position including ties.",
    ],
    noTies: [
      "Final seeding order with all ties broken by conference's tiebreaker rules.",
      "Represents tournament seeding scenarios.",
    ],
    history: [
      `Progression of projected conference standings (with ties) from ${SIM_BLURB}`,
    ],
    firstPlace: [
      `Progression of projected probability of first place conference finish (with ties) from ${SIM_BLURB}`,
    ],
  },
};

export default function BasketballStandingsContent(props: {
  season?: string;
  initialData?: StandingsApiResponse;
  initialConference?: string;
}) {
  return <StandingsContent config={BASKETBALL_STANDINGS} {...props} />;
}
