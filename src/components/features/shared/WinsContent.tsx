"use client";

// Shared implementation of the basketball/football "wins" page content.
// The two sport pages were ~95% identical copies; everything sport-specific
// (standings hook, chart/table components, explainer copy, tracking prefix)
// now arrives through WinsContentConfig, and the page structure, conference
// state, and tracking live here exactly once. The sport files are thin
// wrappers that supply a config — see BballWinsContent / FootballWinsContent.

import { safeDecodeURIComponent } from "@/lib/safe-decode";
import ConferenceSelector from "@/components/common/ConferenceSelector";
import TableActionButtons from "@/components/common/TableActionButtons";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import ErrorMessage from "@/components/ui/ErrorMessage";
import {
  BasketballTableSkeleton,
  BoxWhiskerChartSkeleton,
} from "@/components/ui/LoadingSkeleton";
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
  useState,
} from "react";

export interface WinsStandingsResponse<TTeam> {
  data: TTeam[];
  conferences: string[];
}

export interface WinsContentConfig<TTeam> {
  /** "basketball" | "football" — drives tracking names and season pathnames. */
  sport: string;
  /**
   * Hides the page-level gray title. Set when the chart/table below already
   * render their own bold card titles, so the page doesn't show two stacked
   * titles for the same content.
   */
  hidePageTitle?: boolean;
  /**
   * Normalize the initial ?conf= URL value on first render (e.g. validate it
   * against a known-conference list). Omit to accept the URL value as-is.
   * useConferenceUrl still re-validates against live data after mount.
   */
  resolveInitialConference?: (confFromUrl: string) => string;
  /** Standings hook; both sports share this exact signature. */
  useStandingsData: (
    conference: string,
    season?: string,
    initialData?: WinsStandingsResponse<TTeam>,
  ) => {
    data: WinsStandingsResponse<TTeam> | undefined;
    isLoading: boolean;
    error: Error | null;
    refetch: () => unknown;
  };
  ConferenceChart: ComponentType<{
    standings: TTeam[];
    season?: string;
    headerRight?: ReactNode;
  }>;
  /**
   * Overrides the screenshot/share title for the conference win-distribution
   * chart. Defaults to "Projected Conference Wins" (used for both pageTitle
   * and shareTitle) when omitted, matching the previous shared behavior.
   */
  conferenceChartTitle?: string;
  ConferenceTable: ComponentType<{ standings: TTeam[]; season?: string }>;
  /**
   * Overrides the screenshot/share title for the conference win-distribution
   * table. Defaults to "Projected Conference Wins" (used for both pageTitle
   * and shareTitle) when omitted, matching the previous shared behavior.
   */
  conferenceTableTitle?: string;
  RegSeasonChart: ComponentType<{ standings: TTeam[]; season?: string }>;
  RegSeasonTable: ComponentType<{ standings: TTeam[]; season?: string }>;
  /**
   * Overrides the screenshot/share title for the regular season
   * win-distribution table. Defaults to "Projected Regular Season Wins"
   * (used for both pageTitle and shareTitle) when omitted, matching the
   * previous shared behavior.
   */
  regSeasonTableTitle?: string;
  noDataMessage: string;
  errorFallbackMessage: string;
  errorRetryLabel: string;
  /** Explainer paragraphs rendered under each section, in order. */
  explainers: {
    conferenceChart: string[];
    conferenceTable: string[];
    regSeasonChart: string[];
    regSeasonTable: string[];
  };
}

interface WinsContentProps<TTeam> {
  config: WinsContentConfig<TTeam>;
  season?: string;
  initialData?: WinsStandingsResponse<TTeam>;
  /** Conference the server fetched initialData for (?conf=, src/lib/conference-pages.ts). Defaults to Big 12. */
  initialConference?: string;
}

function Explainer({
  lines,
  className,
}: {
  lines: string[];
  className: string;
}) {
  return (
    <div
      className={`flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4 ${className}`}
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

export default function WinsContent<TTeam>({
  config,
  season,
  initialData,
  initialConference = "Big 12",
}: WinsContentProps<TTeam>) {
  const { startMeasurement, endMeasurement, trackEvent } = useMonitoring();
  const { updatePreference } = useUserPreferences();
  const { isMobile } = useResponsive();
  const searchParams = useSearchParams();
  const pageId = `${config.sport}-wins`;

  const [selectedConference, setSelectedConference] = useState(() => {
    const confParam = searchParams.get("conf");
    if (confParam) {
      const decoded = safeDecodeURIComponent(confParam);
      return config.resolveInitialConference
        ? config.resolveInitialConference(decoded)
        : decoded;
    }
    return "Big 12";
  });
  const [availableConferences, setAvailableConferences] = useState<string[]>(
    [],
  );

  const { handleConferenceChange: handleUrlChange } = useConferenceUrl(
    setSelectedConference,
    availableConferences,
    false, // "All Teams" is not meaningful on the wins pages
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
    // initialData was server-fetched for initialConference (the page's ?conf=, else Big 12) in the
    // page's season (current or archive); apply it just for that conference
    // so the first paint ships real content.
    selectedConference === initialConference ? initialData : undefined,
  );
  // A failed background refresh keeps what is already shown (the
  // server-rendered data): only a fetch with nothing to show is an
  // error. Replacing the page with an error made Google file it as
  // a soft 404 (its renderer drops some requests), 2026-12-13.
  const standingsError = standingsResponse ? null : standingsQueryError;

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
  }, [season, pageId, startMeasurement, endMeasurement, trackEvent]);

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

  // Only attach a season pathname for archive pages; the previous basketball
  // implementation built "/basketball/undefined/wins" for the current season.
  const actionPathname = season
    ? `/${config.sport}/${season}/wins`
    : undefined;

  const standings = standingsResponse?.data || [];

  const section = (
    containerClass: string,
    explainerClass: string,
    explainerLines: string[],
    actionPageName: string,
    pageTitle: string,
    shareTitle: string,
    heading: string | null,
    body: ReactNode,
  ) => (
    <div className="mb-8">
      {heading && (
        <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300 mb-4">
          {heading}
        </h1>
      )}
      <div className={containerClass}>{body}</div>
      <div className="mt-6">
        <div className="flex flex-row items-start gap-4">
          <Explainer lines={explainerLines} className={explainerClass} />
          <div
            className={`flex-shrink-0 ${isMobile ? "w-1/3" : "w-auto mr-2"}`}
          >
            <TableActionButtons
              contentSelector={`.${containerClass}`}
              selectedConference={selectedConference}
              pageName={actionPageName}
              pageTitle={pageTitle}
              shareTitle={shareTitle}
              explainerSelector={`.${explainerClass}`}
              pathname={actionPathname}
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (standingsError) {
    return (
      <ErrorBoundary level="page" onRetry={() => refetch()}>
        <PageLayoutWrapper
          title="Projected Conference Wins"
          hideTitle={config.hidePageTitle}
          conferenceSelector={
            <ConferenceSelector
              conferences={availableConferences}
              selectedConference={selectedConference}
              onChange={handleConferenceChange}
              error={standingsError.message}
              inline={config.hidePageTitle}
            />
          }
          isLoading={false}
        >
          <ErrorMessage
            message={standingsError.message || config.errorFallbackMessage}
            onRetry={() => refetch()}
            retryLabel={config.errorRetryLabel}
          />
        </PageLayoutWrapper>
      </ErrorBoundary>
    );
  }

  if (!standingsLoading && !standingsResponse?.data) {
    return (
      <PageLayoutWrapper
        title="Projected Conference Wins"
        hideTitle={config.hidePageTitle}
        conferenceSelector={
          <ConferenceSelector
            conferences={availableConferences}
            selectedConference={selectedConference}
            onChange={handleConferenceChange}
            inline={config.hidePageTitle}
          />
        }
        isLoading={false}
      >
        <div className="text-center py-12">
          <div className="text-gray-500 dark:text-gray-300 text-lg mb-4">
            {config.noDataMessage}
          </div>
          <p className="text-gray-400 dark:text-gray-300 text-sm mb-6">
            Try selecting a different conference or check back later.
          </p>
        </div>
      </PageLayoutWrapper>
    );
  }

  const {
    ConferenceChart,
    ConferenceTable,
    RegSeasonChart,
    RegSeasonTable,
    explainers,
  } = config;

  const conferenceSelectorNode = (
    <ConferenceSelector
      conferences={availableConferences}
      selectedConference={selectedConference}
      onChange={handleConferenceChange}
      inline={config.hidePageTitle}
    />
  );

  return (
    <ErrorBoundary level="page" onRetry={() => refetch()}>
      <PageLayoutWrapper
        title="Projected Conference Wins"
        hideTitle={config.hidePageTitle}
        conferenceSelector={
          config.hidePageTitle ? undefined : conferenceSelectorNode
        }
        isLoading={standingsLoading}
      >
        <div className="-mt-2 md:-mt-6">
          {standingsLoading ? (
            <div className="space-y-6">
              <BoxWhiskerChartSkeleton />
              <BasketballTableSkeleton />
              <BoxWhiskerChartSkeleton />
              <BasketballTableSkeleton />
            </div>
          ) : (
            <div className="space-y-6">
              {section(
                "box-whisker-container",
                "box-whisker-explainer",
                explainers.conferenceChart,
                `${config.sport}-wins-chart`,
                config.conferenceChartTitle ?? "Projected Conference Wins",
                "Projected Conference Wins Distribution",
                null,
                <ConferenceChart
                  standings={standings}
                  season={season}
                  headerRight={
                    config.hidePageTitle ? conferenceSelectorNode : undefined
                  }
                />,
              )}
              {section(
                "wins-table",
                "wins-explainer",
                explainers.conferenceTable,
                `${config.sport}-wins`,
                config.conferenceTableTitle ?? "Projected Conference Wins",
                config.conferenceTableTitle ?? "Projected Conference Wins Analysis",
                null,
                <ConferenceTable standings={standings} season={season} />,
              )}
              {section(
                "regular-season-box-whisker-container",
                "regular-season-box-whisker-explainer",
                explainers.regSeasonChart,
                `${config.sport}-regular-season-wins-chart`,
                "Projected Regular Season Wins",
                "Projected Regular Season Wins Distribution",
                "Projected Regular Season Wins",
                <RegSeasonChart standings={standings} season={season} />,
              )}
              {section(
                "regular-season-wins-table",
                "regular-season-explainer",
                explainers.regSeasonTable,
                `${config.sport}-regular-season-wins`,
                config.regSeasonTableTitle ?? "Projected Regular Season Wins",
                config.regSeasonTableTitle ??
                  "Projected Regular Season Wins Analysis",
                null,
                <RegSeasonTable standings={standings} season={season} />,
              )}
            </div>
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}
