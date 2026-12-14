"use client";

import TableActionButtons from "@/components/common/TableActionButtons";
import ConferenceSagarinBoxWhiskerChart from "@/components/features/football/ConferenceSagarinBoxWhiskerChart";
import FootballConfBidsHistoryChart from "@/components/features/football/FootballConfBidsHistoryChart";
import FootballConfDataTable from "@/components/features/football/FootballConfDataTable";
import ConferenceTeamWinProbLanes, {
  type WinProbLane,
} from "@/components/features/shared/ConferenceTeamWinProbLanes";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import ErrorMessage from "@/components/ui/ErrorMessage";
import {
  BasketballTableSkeleton,
  BoxWhiskerChartSkeleton,
} from "@/components/ui/LoadingSkeleton";
import { useFootballConfData } from "@/hooks/useFootballConfData";
import { FootballConferenceApiResponse } from "@/types/football";
import { useFootballConfDataHistory } from "@/hooks/useFootballConfDataHistory";
import { useResponsive } from "@/hooks/useResponsive";
import { useMonitoring } from "@/lib/unified-monitoring";
import { Suspense, useEffect, useMemo } from "react";

// FCS teams are an opponent pool, not a conference with its own lane.
const LANE_EXCLUDED_CONFERENCES = ["FCS"];

export default function FootballConfDataContent({ initialData }: { initialData?: FootballConferenceApiResponse }) {
  const { trackEvent } = useMonitoring();
  const { isMobile } = useResponsive();

  const {
    data: confResponse,
    isLoading: confLoading,
    error: confQueryError,
    refetch,
  } = useFootballConfData(undefined, initialData);
  // A failed background refresh keeps what is already shown: only a fetch
  // with nothing to show is an error (a full-page error over server-rendered
  // data made Google file pages as soft 404s, 2026-12-13).
  const confError = confResponse ? null : confQueryError;

  const { data: historyData } = useFootballConfDataHistory();

  const winProbLanes = useMemo<WinProbLane[]>(
    () =>
      (confResponse?.data ?? [])
        .filter((conf) => !LANE_EXCLUDED_CONFERENCES.includes(conf.conference_name))
        .map((conf) => ({
          conference_name: conf.conference_name,
          logo_url: conf.logo_url,
          primary_color: conf.primary_color,
          median: conf.winprob_median,
          teams: conf.team_winprobs ?? [],
        })),
    [confResponse?.data],
  );

  useEffect(() => {
    trackEvent({
      name: "page_view",
      properties: { page: "football-conf-data" },
    });
  }, [trackEvent]);

  if (confError) {
    return (
      <ErrorBoundary level="page" onRetry={() => refetch()}>
        <PageLayoutWrapper
          title="Conference CFP Bid Projections"
          hideTitle
          isLoading={false}
        >
          <ErrorMessage
            message={confError.message || "Failed to load conference data"}
            onRetry={() => refetch()}
            retryLabel="Reload Conference Data"
          />
        </PageLayoutWrapper>
      </ErrorBoundary>
    );
  }

  return (
    <PageLayoutWrapper
      title="Conference CFP Bid Projections"
      hideTitle
      isLoading={confLoading}
    >
      <ErrorBoundary level="component" onRetry={() => refetch()}>
        {confLoading ? (
          <>
            <div className="mb-8">
              <BasketballTableSkeleton
                tableType="standings"
                rows={15}
                teamCols={13}
                showSummaryRows={false}
              />
            </div>
            <div className="mb-8">
              <BoxWhiskerChartSkeleton />
            </div>
            <div className="mb-8">
              <div className="h-96 bg-gray-200 animate-pulse rounded" />
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <div className="conf-data-table">
                <Suspense
                  fallback={
                    <BasketballTableSkeleton
                      tableType="standings"
                      rows={15}
                      teamCols={13}
                      showSummaryRows={false}
                    />
                  }
                >
                  {confResponse?.data && (
                    <FootballConfDataTable
                      confData={confResponse.data}
                      className="conf-data-table"
                    />
                  )}
                </Suspense>
              </div>

              <div className="mt-6">
                <div className="flex flex-row items-start gap-4">
                  <div className="flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                    <div
                      className="conf-data-explainer"
                      style={{ lineHeight: "1.3" }}
                    >
                      <div>
                        Conference bid distribution based on 1,000 season
                        simulations using composite of multiple college football
                        rating models.
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex-shrink-0 ${isMobile ? "w-1/3 pr-2" : "w-auto mr-4"}`}
                  >
                    <TableActionButtons
                      contentSelector=".conf-data-table"
                      pageName="football-conf-data"
                      pageTitle="Conference CFP Bid Projections"
                      shareTitle="Football Conference Bid Analysis"
                      explainerSelector=".conf-data-explainer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <div className="sagarin-box-whisker-container">
                <Suspense fallback={<BoxWhiskerChartSkeleton />}>
                  {confResponse?.data && (
                    <ConferenceSagarinBoxWhiskerChart
                      conferenceData={confResponse.data}
                    />
                  )}
                </Suspense>
              </div>
              <div className="mt-6">
                <div className="flex flex-row items-start gap-4">
                  <div className="sagarin-box-whisker-explainer flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                    <div style={{ lineHeight: "1.3" }}>
                      <div>
                        Win probability distribution by conference based on
                        probability each team in conference would win a game vs
                        the average college football team in a neutral location.
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        Box shows 25th to 75th percentile teams in conference,
                        line shows median, whiskers show top and bottom teams.
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex-shrink-0 ${isMobile ? "w-1/3 pr-2" : "w-auto mr-4"}`}
                  >
                    <TableActionButtons
                      contentSelector=".sagarin-box-whisker-container"
                      explainerSelector=".sagarin-box-whisker-explainer"
                      pageName="conference-win-probability-chart"
                      pageTitle="Conference Win Probability Distribution"
                      shareTitle="Conference Win Probability vs Average Team"
                    />
                  </div>
                </div>
              </div>
            </div>

            {winProbLanes.some((lane) => lane.teams.length > 0) && (
              <div className="mb-8">
                <div className="team-winprob-lanes-container">
                  <ErrorBoundary level="component">
                    <ConferenceTeamWinProbLanes
                      lanes={winProbLanes}
                      opponentLabel="an average college football team"
                    />
                  </ErrorBoundary>
                </div>
                <div className="mt-6">
                  <div className="flex flex-row items-start gap-4">
                    <div className="team-winprob-lanes-explainer flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                      <div style={{ lineHeight: "1.3" }}>
                        <div>
                          Each team&apos;s probability of beating the average
                          college football team at a neutral site, grouped by
                          conference. Dashed line shows the conference median.
                        </div>
                      </div>
                    </div>
                    <div
                      className={`flex-shrink-0 ${isMobile ? "w-1/3 pr-2" : "w-auto mr-4"}`}
                    >
                      <TableActionButtons
                        contentSelector=".team-winprob-lanes-container"
                        explainerSelector=".team-winprob-lanes-explainer"
                        pageName="conference-team-win-probability-lanes"
                        pageTitle="Team Win Probability by Conference"
                        shareTitle="Team Win Probability vs Average Team by Conference"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {historyData && (
              <div className="mb-8">
                <div className="conf-bids-history-container">
                  <ErrorBoundary level="component">
                    <FootballConfBidsHistoryChart
                      timelineData={historyData.timeline_data}
                    />
                  </ErrorBoundary>
                </div>
                <div className="mt-6">
                  <div className="flex flex-row items-start gap-4">
                    <div className="conf-bids-history-explainer flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                      <div style={{ lineHeight: "1.3" }}>
                        <div>
                          Progression of projected CFP bids by conference over
                          time from 1,000 season simulations using composite of
                          multiple college football rating models.
                        </div>
                      </div>
                    </div>
                    <div
                      className={`flex-shrink-0 ${isMobile ? "w-1/3 pr-2" : "w-auto mr-4"}`}
                    >
                      <TableActionButtons
                        contentSelector=".conf-bids-history-container"
                        explainerSelector=".conf-bids-history-explainer"
                        pageName="conference-bids-history-chart"
                        pageTitle="Conference CFP Bids History"
                        shareTitle="Conference CFP Bid Trends Over Time"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </ErrorBoundary>
    </PageLayoutWrapper>
  );
}
