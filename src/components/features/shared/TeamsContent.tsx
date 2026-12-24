"use client";

// Shared implementation of the basketball/football "teams" grid pages
// (current + [season] archive variants; previously four ~98%-identical
// copies). Cards are real anchors (crawlable + middle-clickable); the
// sport differences are the API endpoint, team route, and bid stat.

import { safeDecodeURIComponent } from "@/lib/safe-decode";
import ConferenceSelector from "@/components/common/ConferenceSelector";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import ErrorMessage from "@/components/ui/ErrorMessage";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TeamLogo from "@/components/ui/TeamLogo";
import { useResponsive } from "@/hooks/useResponsive";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useMonitoring } from "@/lib/unified-monitoring";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import styles from "./TeamsContent.module.css";
import {
  useTeamList,
  type TeamListResponse,
  type TeamListRow,
} from "@/hooks/useTeamList";
import { conferenceLabel } from "@/lib/display-names";

const cx = (...classes: Array<string | false | undefined>) =>
  classes.filter(Boolean).join(" ");

export type TeamsApiRow = TeamListRow;

export interface TeamsContentConfig {
  sport: "basketball" | "football";
  /** Tracking page id ("basketball-teams" | "football-teams"). */
  pageId: string;
  /** Bid column label ("NCAA Bid" | "Playoff Bid"). */
  bidLabel: string;
  /** Extract the bid percentage (0-100) from an API row. */
  getBidPct: (row: TeamsApiRow) => number | undefined;
  title: string;
  /**
   * Hide PageLayoutWrapper's gray page-level title in favor of the bold
   * title rendered in this component's own card header. Only set this on
   * the football config (see PAGE_MODERNIZATION_GUIDE.md) - basketball is
   * left on the old page-level title until it gets the same treatment.
   */
  hidePageTitle?: boolean;
}

interface Team {
  team_name: string;
  logo_url: string;
  primary_color?: string;
  conference: string;
  actual_conference_wins: number;
  actual_conference_losses: number;
  actual_total_wins: number;
  actual_total_losses: number;
  bid_pct?: number;
}

interface TeamsContentProps {
  config: TeamsContentConfig;
  season?: string;
  /** The season's team list fetched on the server, so the first paint has the grid. */
  initialData?: TeamListResponse;
}

export default function TeamsContent({
  config,
  season,
  initialData,
}: TeamsContentProps) {
  const { trackEvent } = useMonitoring();
  const { preferences, preferencesLoaded, updatePreference } = useUserPreferences();
  const { isMobile } = useResponsive();
  const searchParams = useSearchParams();

  const [selectedConference, setSelectedConference] = useState(() => {
    const confParam = searchParams.get("conf");
    // An old stored name (?conf=Metro_Atlantic_Athletic) selects the
    // conference by the name the list shows (src/lib/display-names.ts).
    if (confParam) return conferenceLabel(config.sport, safeDecodeURIComponent(confParam), season);
    return "Big 12";
  });

  // The saved conference is only known once localStorage has been read,
  // after hydration (useLocalStorage); choosing it in the first render made
  // the page differ from the server's HTML (React error #418).
  const savedConference = preferencesLoaded ? preferences.defaultConference : null;
  const hasConfParam = searchParams.has("conf");
  useEffect(() => {
    if (savedConference && !hasConfParam) setSelectedConference(savedConference);
  }, [savedConference, hasConfParam]);

  useEffect(() => {
    trackEvent({
      name: "page_view",
      properties: {
        page: config.pageId,
        conference: selectedConference,
        season: season || "current",
      },
    });
  }, [selectedConference, season, config.pageId, trackEvent]);

  // One request per sport and season; switching conference filters locally.
  const {
    data: teamList,
    isLoading: loading,
    error: queryError,
  } = useTeamList(config.sport, season, initialData);
  // A failed background refresh keeps what is already shown: only a fetch
  // with nothing to show is an error (a full-page error over server-rendered
  // data made Google file pages as soft 404s, 2026-12-13).
  const error = queryError && !teamList ? "Failed to load teams data" : null;
  const rows = teamList?.data;

  const availableConferences = useMemo(() => {
    if (!Array.isArray(rows)) return Array.from(new Set(["All Teams", selectedConference]));
    const unique = Array.from(new Set(rows.map((team) => team.conference)))
      .filter(Boolean)
      .sort();
    return ["All Teams", ...unique];
  }, [rows, selectedConference]);

  const { getBidPct } = config;
  const teamsData: Team[] = useMemo(() => {
    const all = Array.isArray(rows) ? rows : [];
    const filtered =
      selectedConference === "All Teams"
        ? all
        : all.filter((team) => team.conference === selectedConference);

    return filtered
      .map((team) => {
        const [totalWins, totalLosses] = team.overall_record
          ?.split("-")
          .map(Number) || [0, 0];
        const [confWins, confLosses] = team.conference_record
          ?.split("-")
          .map(Number) || [0, 0];

        return {
          team_name: team.team_name,
          logo_url: team.logo_url,
          primary_color: team.primary_color,
          conference: team.conference,
          actual_conference_wins: confWins || 0,
          actual_conference_losses: confLosses || 0,
          actual_total_wins: totalWins || 0,
          actual_total_losses: totalLosses || 0,
          bid_pct: getBidPct(team),
        };
      })
      .sort((a, b) => a.team_name.localeCompare(b.team_name));
  }, [rows, selectedConference, getBidPct]);

  const handleConferenceChange = (conference: string) => {
    setSelectedConference(conference);
    if (conference !== "All Teams") {
      updatePreference("defaultConference", conference);
    }
  };

  const teamHref = (teamName: string) =>
    season
      ? `/${config.sport}/${season}/team/${encodeURIComponent(teamName)}/`
      : `/${config.sport}/team/${encodeURIComponent(teamName)}/`;

  const formatBidPct = (value?: number) => {
    if (value === null || value === undefined || isNaN(value)) return "-";
    return `${Math.round(value)}%`;
  };

  const statCell = (label: string, value: string) => (
    <div className={styles.statCell}>
      <div className={cx(styles.statLabel, isMobile && styles.mobile)}>
        {label}
      </div>
      <div className={cx(styles.statValue, isMobile && styles.mobile)}>
        {value}
      </div>
    </div>
  );

  // A client-side link, like the header's: a plain <a> reloaded the whole
  // site on every click.
  const TeamCard = ({ team }: { team: Team }) => (
    <Link
      href={teamHref(team.team_name)}
      prefetch={false}
      className={cx(
        styles.teamCard,
        isMobile && styles.mobile,
        config.hidePageTitle && styles.teamCardModern,
      )}
      style={
        config.hidePageTitle
          ? { borderColor: team.primary_color || "rgb(148 163 184 / 0.5)" }
          : undefined
      }
    >
      <TeamLogo
        logoUrl={team.logo_url}
        teamName={team.team_name}
        size={isMobile ? 36 : 48}
      />

      <h3 className={cx(styles.teamName, isMobile && styles.mobile)}>
        {team.team_name}
      </h3>

      <div className={cx(styles.statRow, isMobile && styles.mobile)}>
        {statCell(
          "Overall",
          `${team.actual_total_wins}-${team.actual_total_losses}`,
        )}
        {statCell(
          "Conference",
          `${team.actual_conference_wins}-${team.actual_conference_losses}`,
        )}
        {statCell(config.bidLabel, formatBidPct(team.bid_pct))}
      </div>
    </Link>
  );

  const conferenceSelectorNode = (
    <ConferenceSelector
      conferences={availableConferences}
      selectedConference={selectedConference}
      onChange={handleConferenceChange}
      inline={config.hidePageTitle}
    />
  );

  const grid = (
    <div
      className={cx(styles.grid, isMobile && styles.mobile)}
      style={{
        gridTemplateColumns: isMobile
          ? "repeat(auto-fill, minmax(140px, 1fr))"
          : "repeat(auto-fill, minmax(180px, 1fr))",
      }}
    >
      {teamsData.map((team) => (
        <TeamCard key={team.team_name} team={team} />
      ))}
    </div>
  );

  // Football's config hides PageLayoutWrapper's gray title in favor of a
  // bold title in the card header, matching the modernized football pages.
  // Basketball is left on the old undecorated layout until it gets the
  // same treatment deliberately - see PAGE_MODERNIZATION_GUIDE.md.
  const body = config.hidePageTitle ? (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup} data-screenshot-hide="true">
          <h1 className={styles.title}>{config.title}</h1>
        </div>
        <div data-screenshot-hide="true">{conferenceSelectorNode}</div>
      </div>
      {loading ? <LoadingSpinner /> : grid}
    </div>
  ) : (
    <div className="w-full">{loading ? <LoadingSpinner /> : grid}</div>
  );

  if (error) {
    const errorBody = config.hidePageTitle ? (
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.titleGroup} data-screenshot-hide="true">
            <h1 className={styles.title}>{config.title}</h1>
          </div>
          <div data-screenshot-hide="true">{conferenceSelectorNode}</div>
        </div>
        <div style={{ padding: "0 1.35rem 1.35rem" }}>
          <ErrorMessage message={error} />
        </div>
      </div>
    ) : (
      <ErrorMessage message={error} />
    );

    return (
      <ErrorBoundary level="page">
        <PageLayoutWrapper
          title={config.title}
          conferenceSelector={
            config.hidePageTitle ? undefined : conferenceSelectorNode
          }
          hideTitle={config.hidePageTitle}
          isLoading={false}
        >
          {errorBody}
        </PageLayoutWrapper>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper
        title={config.title}
        conferenceSelector={
          config.hidePageTitle ? undefined : conferenceSelectorNode
        }
        hideTitle={config.hidePageTitle}
        isLoading={loading}
      >
        {body}
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}
