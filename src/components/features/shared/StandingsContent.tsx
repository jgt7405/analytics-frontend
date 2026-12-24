"use client";

// Shared implementation of the basketball/football "standings" page content,
// covering both the current-season pages and the [season] archive pages
// (which were previously four separate drifted copies). Sport-specific parts
// (hooks, table/chart components, season math, copy) come in through
// StandingsContentConfig; see BasketballStandingsContent /
// FootballStandingsContent for the configs.

import { safeDecodeURIComponent } from "@/lib/safe-decode";
import ConferenceSelector from "@/components/common/ConferenceSelector";
import TableActionButtons from "@/components/common/TableActionButtons";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { BasketballTableSkeleton } from "@/components/ui/LoadingSkeleton";
import { useConferenceUrl } from "@/hooks/useConferenceUrl";
import { useResponsive } from "@/hooks/useResponsive";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useMonitoring } from "@/lib/unified-monitoring";
import { useSearchParams } from "next/navigation";
import {
  ComponentType,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

interface DatedItem {
  date: string;
}

export interface StandingsHistoryData<
  TTimeline extends DatedItem,
  TFirstPlace extends DatedItem,
> {
  timeline_data?: TTimeline[];
  first_place_data?: TFirstPlace[];
}

export interface StandingsContentConfig<
  TTeam,
  TTimeline extends DatedItem,
  TFirstPlace extends DatedItem,
> {
  /** "basketball" | "football" — used in copy only; tracking uses pageId. */
  sport: string;
  /**
   * Hides the page-level gray title. Set when the tables below already
   * render their own bold card titles, so the page doesn't show two stacked
   * titles for the same content.
   */
  hidePageTitle?: boolean;
  /** Lets a sport-specific history chart own the modern card title/header. */
  historyTitleInCard?: boolean;
  /** Same as historyTitleInCard, for the first-place-probability chart. */
  firstPlaceTitleInCard?: boolean;
  /** Tracking page id (kept per-sport for analytics continuity). */
  pageId: string;
  /** Validate the initial ?conf= URL value; omit to accept it as-is. */
  resolveInitialConference?: (confFromUrl: string) => string;
  /** Conferences to hide in the selector (e.g. football hides Independent). */
  excludeConferences?: string[];
  useStandingsData: (
    conference: string,
    season?: string,
    initialData?: { data: TTeam[]; conferences: string[] },
  ) => {
    data: { data: TTeam[]; conferences: string[] } | undefined;
    isLoading: boolean;
    error: Error | null;
    refetch: () => unknown;
  };
  useHistoryData: (
    conference: string,
    season?: string,
  ) => {
    data: StandingsHistoryData<TTimeline, TFirstPlace> | null | undefined;
  };
  /** Label for the current season (e.g. "2025-26"), derived from data. */
  computeCurrentSeason: (
    standingsData: TTeam[] | undefined,
    historyMaxDate: string | undefined,
  ) => string;
  /** Date window of a season, for filtering history rows. */
  seasonWindow: (seasonYear: number) => { start: string; end: string };
  StandingsTable: ComponentType<{
    standings: TTeam[];
    season?: string;
    headerRight?: ReactNode;
  }>;
  NoTiesTable: ComponentType<{ standings: TTeam[]; season?: string }>;
  HistoryChart: ComponentType<{
    timelineData: TTimeline[];
    conferenceSize: number;
    season: string;
    headerRight?: ReactNode;
  }>;
  FirstPlaceChart: ComponentType<{
    firstPlaceData: TFirstPlace[];
    season: string;
    headerRight?: ReactNode;
  }>;
  /** Basketball-only standings progression table; omit to skip the section. */
  ProgressionTable?: ComponentType<{
    timelineData: TTimeline[];
    conferenceSize: number;
  }>;
  noTiesHeading: string;
  noTiesPageTitle: string;
  noTiesShareTitle: string;
  errorFallbackMessage: string;
  explainers: {
    standings: string[];
    noTies: string[];
    history: string[];
    firstPlace: string[];
  };
}

interface StandingsContentProps<
  TTeam,
  TTimeline extends DatedItem,
  TFirstPlace extends DatedItem,
> {
  config: StandingsContentConfig<TTeam, TTimeline, TFirstPlace>;
  season?: string;
  initialData?: { data: TTeam[]; conferences: string[] };
  /** Conference the server fetched initialData for (?conf=, src/lib/conference-pages.ts). Defaults to Big 12. */
  initialConference?: string;
}

function Explainer({
  lines,
  explainerClass,
}: {
  lines: string[];
  explainerClass?: string;
}) {
  return (
    <div
      className={`flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4 ${explainerClass || ""}`}
    >
      <div style={{ lineHeight: "1.3" }}>
        {lines.map((line, i) => (
          <div key={i} style={i > 0 ? { marginTop: "6px" } : undefined}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StandingsContent<
  TTeam,
  TTimeline extends DatedItem,
  TFirstPlace extends DatedItem,
>({
  config,
  season,
  initialData,
  initialConference = "Big 12",
}: StandingsContentProps<TTeam, TTimeline, TFirstPlace>) {
  const { startMeasurement, endMeasurement, trackEvent } = useMonitoring();
  const { updatePreference } = useUserPreferences();
  const { isMobile } = useResponsive();
  const searchParams = useSearchParams();
  const pageId = config.pageId;

  const [selectedConference, setSelectedConference] = useState(() => {
    const confParam = searchParams.get("conf");
    if (confParam) {
      const decoded = safeDecodeURIComponent(confParam);
      return config.resolveInitialConference
        ? config.resolveInitialConference(decoded)
        : decoded;
    }
    // What the server rendered: the saved conference (localStorage) can't
    // be known there, and useConferenceUrl keeps Big 12 without ?conf=.
    return "Big 12";
  });
  const [availableConferences, setAvailableConferences] = useState<string[]>([
    "Big 12",
  ]);

  const { handleConferenceChange: handleUrlChange } = useConferenceUrl(
    setSelectedConference,
    availableConferences,
    false, // "All Teams" is not meaningful on standings pages
  );

  const useStandingsData = config.useStandingsData;
  const {
    data: standingsResponse,
    isLoading: standingsLoading,
    error: standingsQueryError,
    refetch,
  } = useStandingsData(
    selectedConference,
    season,
    // Server-fetched initialData is for initialConference (the page's ?conf=, else Big 12) in the
    // page's season (current or archive; only the page's own season is ever
    // passed).
    selectedConference === initialConference ? initialData : undefined,
  );
  // A failed background refresh keeps what is already shown (the
  // server-rendered data): only a fetch with nothing to show is an
  // error. Replacing the page with an error made Google file it as
  // a soft 404 (its renderer drops some requests), 2026-12-13.
  const standingsError = standingsResponse ? null : standingsQueryError;

  const useHistoryData = config.useHistoryData;
  const { data: historyData } = useHistoryData(selectedConference, season);

  // Archive pages show the season from the URL; current pages derive a label
  // from the data (per-sport rules live in the config).
  const displaySeason = useMemo(() => {
    if (season) return season;
    let historyMaxDate: string | undefined;
    if (historyData?.timeline_data && historyData.timeline_data.length > 0) {
      historyMaxDate = historyData.timeline_data.reduce(
        (max, item) => (item.date > max ? item.date : max),
        historyData.timeline_data[0].date,
      );
    }
    return config.computeCurrentSeason(standingsResponse?.data, historyMaxDate);
  }, [season, standingsResponse, historyData, config]);

  // Keep only history rows inside the displayed season's window.
  const filteredHistoryData = useMemo(() => {
    if (!historyData) return null;
    const seasonYear = parseInt(displaySeason.split("-")[0]);
    const { start, end } = config.seasonWindow(seasonYear);
    const inWindow = (item: DatedItem) =>
      item.date >= start && item.date <= end;
    return {
      ...historyData,
      timeline_data: historyData.timeline_data?.filter(inWindow) || [],
      first_place_data: historyData.first_place_data?.filter(inWindow) || [],
    };
  }, [historyData, displaySeason, config]);

  useEffect(() => {
    if (standingsResponse?.conferences) {
      setAvailableConferences(standingsResponse.conferences);
    }
  }, [standingsResponse]);

  useEffect(() => {
    startMeasurement(`${pageId}-page-load`);
    trackEvent({
      name: "page_view",
      properties: {
        page: pageId,
        conference: selectedConference,
        season: season || "current",
      },
    });
    return () => {
      endMeasurement(`${pageId}-page-load`);
    };
  }, [
    season,
    pageId,
    selectedConference,
    startMeasurement,
    endMeasurement,
    trackEvent,
  ]);

  useEffect(() => {
    if (!standingsLoading && standingsResponse) {
      const loadTime = endMeasurement(`${pageId}-page-load`);
      trackEvent({
        name: "data_load_success",
        properties: {
          page: pageId,
          conference: selectedConference,
          season: season || "current",
          loadTime,
          teamsCount: standingsResponse.data?.length || 0,
        },
      });
    }
  }, [
    standingsLoading,
    standingsResponse,
    selectedConference,
    season,
    pageId,
    endMeasurement,
    trackEvent,
  ]);

  useEffect(() => {
    if (standingsError) {
      trackEvent({
        name: "data_load_error",
        properties: {
          page: pageId,
          conference: selectedConference,
          season: season || "current",
          errorMessage: standingsError.message,
        },
      });
    }
  }, [standingsError, selectedConference, season, pageId, trackEvent]);

  const handleConferenceChange = useCallback(
    (conference: string) => {
      startMeasurement("conference-change");
      handleUrlChange(conference);
      updatePreference("defaultConference", conference);
      trackEvent({
        name: "conference_changed",
        properties: {
          page: pageId,
          fromConference: selectedConference,
          toConference: conference,
          season: season || "current",
        },
      });
      endMeasurement("conference-change");
    },
    [
      startMeasurement,
      handleUrlChange,
      updatePreference,
      trackEvent,
      endMeasurement,
      selectedConference,
      season,
      pageId,
    ],
  );

  const conferenceSelector = (
    <ConferenceSelector
      conferences={availableConferences}
      selectedConference={selectedConference}
      onChange={handleConferenceChange}
      excludeConferences={config.excludeConferences}
      error={standingsError?.message}
      inline={config.hidePageTitle}
    />
  );

  const tableSkeleton = (
    <BasketballTableSkeleton
      tableType="standings"
      rows={12}
      teamCols={10}
      showSummaryRows={true}
    />
  );

  const section = (
    containerClass: string,
    explainerLines: string[],
    actionPageName: string,
    pageTitle: string,
    shareTitle: string,
    heading: ReactNode,
    body: ReactNode,
  ) => (
    <ErrorBoundary level="component" onRetry={() => refetch()}>
      <div className="mb-8">
        {heading && (
          <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300 mb-4">
            {heading}
          </h1>
        )}
        <div className={containerClass}>{body}</div>
        <div className="mt-6">
          <div className="flex flex-row items-start gap-4">
            <Explainer
              lines={explainerLines}
              explainerClass={`${containerClass}-explainer`}
            />
            <div
              className={`flex-shrink-0 ${isMobile ? "w-1/3" : "w-auto mr-2"}`}
            >
              <TableActionButtons
                selectedConference={selectedConference}
                contentSelector={`.${containerClass}`}
                explainerSelector={`.${containerClass}-explainer`}
                pageName={actionPageName}
                pageTitle={pageTitle}
                shareTitle={shareTitle}
              />
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );

  if (standingsError) {
    return (
      <ErrorBoundary level="page" onRetry={() => refetch()}>
        <PageLayoutWrapper
          title="Projected Conference Standings"
          subtitle="(Including Ties)"
          hideTitle={config.hidePageTitle}
          conferenceSelector={conferenceSelector}
          isLoading={false}
        >
          <ErrorMessage
            message={standingsError.message || config.errorFallbackMessage}
            onRetry={() => refetch()}
            retryLabel="Reload Standings"
          />
        </PageLayoutWrapper>
      </ErrorBoundary>
    );
  }

  if (!standingsLoading && !standingsResponse?.data) {
    return (
      <PageLayoutWrapper
        title="Projected Conference Standings"
        subtitle="(Including Ties)"
        hideTitle={config.hidePageTitle}
        conferenceSelector={conferenceSelector}
        isLoading={false}
      >
        <div className="text-center py-12">
          <div className="text-gray-500 dark:text-gray-300 text-lg mb-4">
            No standings data available
          </div>
          <p className="text-gray-400 text-sm mb-6">
            Try selecting a different conference or check back later.
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Retry Loading
          </button>
        </div>
      </PageLayoutWrapper>
    );
  }

  const {
    StandingsTable,
    NoTiesTable,
    HistoryChart,
    FirstPlaceChart,
    ProgressionTable,
    explainers,
  } = config;
  const standings = standingsResponse?.data;
  const conferenceSize = standings?.length || 12;

  return (
    <ErrorBoundary level="page" onRetry={() => refetch()}>
      <PageLayoutWrapper
        title="Projected Conference Standings"
        subtitle="(Including Ties)"
        hideTitle={config.hidePageTitle}
        conferenceSelector={
          config.hidePageTitle ? undefined : conferenceSelector
        }
        isLoading={standingsLoading}
      >
        <div className="-mt-2 md:-mt-6">
          {standingsLoading ? (
            <>
              <div className="mb-8">
                {tableSkeleton}
                <div className="mt-4 flex gap-2">
                  <div className="h-8 w-20 bg-gray-200 animate-pulse rounded" />
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded" />
                </div>
              </div>
              <div className="mb-8">
                <div className="h-7 w-80 bg-gray-300 animate-pulse rounded mb-4" />
                {tableSkeleton}
                <div className="mt-4 flex gap-2">
                  <div className="h-8 w-20 bg-gray-200 animate-pulse rounded" />
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded" />
                </div>
              </div>
              <div className="mt-6">
                <div className="flex flex-row items-start gap-4">
                  <div className="flex-1 pr-4">
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-5/6 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-4/5 bg-gray-200 animate-pulse rounded" />
                    </div>
                  </div>
                  <div
                    className={`flex-shrink-0 ${isMobile ? "w-1/3" : "w-20"}`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="h-8 w-full bg-gray-200 animate-pulse rounded" />
                      <div className="h-8 w-full bg-gray-200 animate-pulse rounded" />
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {section(
                "standings-table",
                explainers.standings,
                "standings-ties",
                "Projected Conference Standings (including ties)",
                "Conference Standings with Ties",
                null,
                // No Suspense boundaries around the two tables: nothing in
                // them suspends, and React's server renderer sends a large
                // finished boundary separately, so a slow phone painted the
                // taller skeleton first and the page jumped when the table
                // replaced it.
                standings && (
                  <StandingsTable
                    standings={standings}
                    season={season}
                    headerRight={
                      config.hidePageTitle ? conferenceSelector : undefined
                    }
                  />
                ),
              )}
              {section(
                "standings-no-ties-table",
                explainers.noTies,
                "standings-no-ties",
                config.noTiesPageTitle,
                config.noTiesShareTitle,
                <>
                  {config.noTiesHeading}
                  <span className="block text-xs font-normal text-gray-500 dark:text-gray-300 sm:inline sm:ml-1.5 sm:text-sm">
                    (Breaking All Ties)
                  </span>
                </>,
                standings && (
                  <NoTiesTable standings={standings} season={season} />
                ),
              )}
              {filteredHistoryData && (
                <div className="space-y-6 mb-8">
                  {section(
                    "standings-history-chart",
                    explainers.history,
                    "standings-history",
                    "Conference Rankings History Over Time",
                    "Conference Rankings History",
                    config.historyTitleInCard ? null : (
                      <>
                        Conference Rankings History
                        <span className="block text-xs font-normal text-gray-500 dark:text-gray-300 sm:inline sm:ml-1.5 sm:text-sm">
                          (Over Time)
                        </span>
                      </>
                    ),
                    <HistoryChart
                      timelineData={filteredHistoryData.timeline_data}
                      conferenceSize={conferenceSize}
                      season={displaySeason}
                      headerRight={
                        config.historyTitleInCard && config.hidePageTitle
                          ? conferenceSelector
                          : undefined
                      }
                    />,
                  )}
                  {section(
                    "first-place-chart",
                    explainers.firstPlace,
                    "first-place-history",
                    "First Place Probability History Over Time",
                    "First Place Probability History",
                    config.firstPlaceTitleInCard ? null : (
                      <>
                        First Place Probability History
                        <span className="block text-xs font-normal text-gray-500 dark:text-gray-300 sm:inline sm:ml-1.5 sm:text-sm">
                          (Over Time)
                        </span>
                      </>
                    ),
                    <FirstPlaceChart
                      firstPlaceData={filteredHistoryData.first_place_data}
                      season={displaySeason}
                      headerRight={
                        config.firstPlaceTitleInCard && config.hidePageTitle
                          ? conferenceSelector
                          : undefined
                      }
                    />,
                  )}
                  {ProgressionTable &&
                    section(
                      "standings-progression-table",
                      [],
                      "standings-progression",
                      "Projected Conference Standings Progression",
                      "Standings Progression",
                      <>Projected Conference Standings Progression </>,
                      <ProgressionTable
                        timelineData={filteredHistoryData.timeline_data}
                        conferenceSize={conferenceSize}
                      />,
                    )}
                </div>
              )}
            </>
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}
