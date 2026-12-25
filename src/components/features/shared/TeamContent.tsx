"use client";

// Shared implementation of the basketball/football team pages (current +
// [season] archive variants; previously four drifted copies totalling
// ~3,800 lines, each containing its own mobile AND desktop copy of every
// section). The scaffolding lives here once: loading/error states, the
// team header (mobile + desktop), the section card chrome (border, heading,
// logo watermark), column layout, screenshot button/modal, and the
// teamConf URL sync. Sports describe their sections declaratively in a
// TeamContentConfig; each section renders once and is placed into both
// layouts by key.

import { safeDecodeURIComponent } from "@/lib/safe-decode";
import type { Sport } from "@/config/seasons";
import { SPORTS } from "@/config/sports";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import ErrorMessage from "@/components/ui/ErrorMessage";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TeamLogo from "@/components/ui/TeamLogo";
import { useResponsive } from "@/hooks/useResponsive";
import { useMonitoring } from "@/lib/unified-monitoring";
import { Download } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ensureContrast, teamAccentColor } from "@/lib/color-utils";
import { conferenceLogoPath } from "@/lib/display-names";
import { useIsDark } from "./history-chart/useIsDark";

// Loaded on first open: the modal and the export code behind it aren't part
// of the page's first-load JS.
const ScreenshotModal = dynamic(() => import("@/components/common/ScreenshotModal"), {
  ssr: false,
});

// Matches the gradient/border/shadow "card" look used across the
// modernized Wins/Standings/CWV/etc. pages (PAGE_MODERNIZATION_GUIDE.md
// §1). Only applied when config.modernCards is set (football) - see the
// flag's doc comment below for why basketball keeps the old chrome.
const MODERN_CARD_CLASS =
  "relative border border-slate-200/90 dark:border-slate-700/90 rounded-[1.25rem] bg-gradient-to-br from-white to-[#fbfdff] dark:from-[#111827] dark:to-[#0f172a] shadow-[0_22px_55px_-36px_rgb(15_23_42_/_0.36),0_8px_22px_-18px_rgb(15_23_42_/_0.24)] dark:shadow-[0_24px_58px_-34px_rgb(0_0_0_/_0.82)]";
// Stat tiles nest INSIDE the header's MODERN_CARD_CLASS card, so the
// gradient/shadow card's near-white-on-white border reads as invisible
// there (visible fine on the page background, not against another card).
// Use a darker, fully-opaque border + solid tinted bg (not translucent -
// a translucent bg over the parent's near-white gradient washes out the
// same way the border did) so the tile reads as a clearly distinct box.
const MODERN_NESTED_CARD_CLASS =
  "relative rounded-2xl border-2 border-slate-300 dark:border-slate-500 bg-slate-100 dark:bg-slate-800 shadow-sm";
const LEGACY_CARD_CLASS = "bg-white dark:bg-slate-800 rounded-lg relative";
const LEGACY_CARD_STYLE: React.CSSProperties = { border: "1px solid #d1d5db" };

const modernHeadingClass = (mobile: boolean) =>
  `${mobile ? "text-base" : "text-lg"} font-bold tracking-[-0.01em] text-slate-700 dark:text-slate-300`;
const legacyHeadingClass = (mobile: boolean) =>
  mobile ? "text-base font-semibold" : "text-lg font-semibold";

export interface TeamInfoLike {
  team_name: string;
  conference: string;
  logo_url: string;
  conf_logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  overall_record: string;
  conference_record: string;
  average_seed?: number;
}

export interface TeamRenderContext<TData> {
  teamData: TData;
  teamInfo: TeamInfoLike;
  /** Season label for charts: archive season, or computed from history. */
  displaySeason: string;
  /** Raw archive season from the URL (undefined on current pages). */
  season?: string;
  navigateToTeam: (targetTeam: string) => void;
}

export interface TeamSection<TData> {
  key: string;
  heading: string;
  /** CSS class on the card; also the screenshot selector. */
  containerClass: string;
  /** Show the small team-logo watermark next to the heading. */
  watermark?: boolean;
  /** Size the screenshot to the chart rather than the (wider) card. */
  screenshotFitContent?: boolean;
  /** Team Schedule uses a distinct card frame with a bordered header. */
  scheduleFrame?: boolean;
  /** Omit the section when this returns false (e.g. data not loaded yet). */
  visible?: (teamData: TData) => boolean;
  render: (ctx: TeamRenderContext<TData>) => ReactNode;
}

export interface TeamContentConfig<TData, THistory> {
  /** "basketball" | "football" — used for team routes. */
  sport: Sport;
  /**
   * Use the modernized card shell (gradient/border/shadow, bold section
   * headings) instead of the old flat `border: 1px solid #d1d5db` chrome.
   * Only set on the football config - see PAGE_MODERNIZATION_GUIDE.md.
   * Basketball is left on the old chrome until it gets the same treatment
   * deliberately.
   */
  modernCards?: boolean;
  /** Tracking page id ("basketball-team" | "football-team"). */
  pageId: string;
  useTeamData: (
    teamname: string,
    season?: string,
    initialData?: TData,
  ) => {
    data: TData | undefined;
    isLoading: boolean;
    error: Error | null;
    refetch: () => unknown;
  };
  useHistoryData: (
    teamname: string,
    season?: string,
  ) => { data: THistory | null | undefined };
  computeSeason: (history: THistory | null | undefined) => string;
  getTeamInfo: (data: TData) => TeamInfoLike;
  /** Rank shown after the team name in the h1 ("" to hide). */
  getRankLabel: (info: TeamInfoLike) => string;
  /**
   * Record including postseason games, or null when there is none to show
   * (archive seasons, sports without one). When given, the record box shows
   * "Regular" in place of "Overall" and adds it as a third stat, "Full".
   */
  getFullRecord?: (data: TData, season?: string) => string | null;
  /** Third header stat (bid percentage). */
  bidLabel: string;
  getBidDisplay: (info: TeamInfoLike) => string;
  sections: TeamSection<TData>[];
  /** Section keys in mobile order; "screenshot" places the download button. */
  mobileOrder: string[];
  /** Desktop column assignments (button always ends the left column). */
  desktopLeft: string[];
  desktopRight: string[];
}

interface TeamContentProps<TData, THistory> {
  config: TeamContentConfig<TData, THistory>;
  params: { teamname: string };
  season?: string;
  initialData?: TData;
}

export default function TeamContent<TData, THistory>({
  config,
  params,
  season,
  initialData,
}: TeamContentProps<TData, THistory>) {
  const { trackEvent } = useMonitoring();
  const { isMobile } = useResponsive();
  const isDark = useIsDark();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isScreenshotModalOpen, setIsScreenshotModalOpen] = useState(false);

  const teamname = safeDecodeURIComponent(params.teamname);

  const useTeamData = config.useTeamData;
  const {
    data: teamData,
    isLoading,
    error: queryError,
    refetch,
  } = useTeamData(teamname, season, initialData);
  // A failed background refresh keeps what is already shown (the
  // server-rendered data): only a fetch with nothing to show is an
  // error. Replacing the page with an error made Google file it as
  // a soft 404 (its renderer drops some requests), 2026-12-13.
  const error = teamData ? null : queryError;

  const useHistoryData = config.useHistoryData;
  const { data: historyData } = useHistoryData(teamname, season);

  const displaySeason = season ?? config.computeSeason(historyData);

  useEffect(() => {
    trackEvent({
      name: "page_view",
      properties: {
        page: config.pageId,
        team: teamname,
        season: season || "current",
      },
    });
  }, [teamname, season, config.pageId, trackEvent]);

  // Expose the team's conference in the URL so conference pages opened from
  // here preselect it (useConferenceUrl reads teamConf with priority).
  const teamConference = teamData
    ? config.getTeamInfo(teamData).conference
    : undefined;
  useEffect(() => {
    // Only write when it differs: replaceState updates searchParams, which
    // re-runs this effect, so an unconditional write looped ~40 times a
    // second - re-rendering everything that reads the router and starving
    // every client-side navigation off the page (links never completed).
    if (teamConference && searchParams.get("teamConf") !== teamConference) {
      const urlParams = new URLSearchParams(searchParams.toString());
      urlParams.set("teamConf", teamConference);
      const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
      window.history.replaceState({}, "", newUrl);
    }
  }, [teamConference, searchParams]);

  const navigateToTeam = useCallback(
    (targetTeam: string) => {
      if (targetTeam && targetTeam !== teamname) {
        const base = season
          ? `/${config.sport}/${season}/team/`
          : `/${config.sport}/team/`;
        router.push(`${base}${encodeURIComponent(targetTeam)}`);
      }
    },
    [teamname, season, config.sport, router],
  );

  if (error) {
    return (
      <ErrorBoundary level="page">
        <div className="container mx-auto px-4 pt-6 pb-2 md:pt-6 md:pb-3">
          <ErrorMessage
            message={error.message || "Failed to load team data"}
            onRetry={() => refetch()}
            retryLabel="Reload Team Data"
          />
        </div>
      </ErrorBoundary>
    );
  }

  if (isLoading || !teamData) {
    return (
      <div className="container mx-auto px-4 pt-6 pb-2 md:pt-6 md:pb-3">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" message="Loading team data..." />
        </div>
      </div>
    );
  }

  const teamInfo = config.getTeamInfo(teamData);

  // Conference logo: prefer the API-provided URL, otherwise the file named
  // after the stored conference name (the data may carry its display name).
  const conferenceLogoUrl =
    teamInfo.conf_logo_url || conferenceLogoPath(teamInfo.conference);

  const rankLabel = config.getRankLabel(teamInfo);

  const ctx: TeamRenderContext<TData> = {
    teamData,
    teamInfo,
    displaySeason,
    season,
    navigateToTeam,
  };

  const sectionsByKey = new Map(config.sections.map((s) => [s.key, s]));

  const screenshotOptions = config.sections
    .filter((s) => !s.visible || s.visible(teamData))
    .map((s) => ({
      id: s.key,
      label: s.heading,
      selector: `.${s.containerClass}`,
      fitContent: s.screenshotFitContent,
    }));

  const watermark = (size: number, style: React.CSSProperties) =>
    teamInfo.logo_url && (
      <div className="absolute" style={{ ...style, width: size, height: size }}>
        <Image
          src={teamInfo.logo_url}
          alt={`${teamInfo.team_name} logo`}
          width={size}
          height={size}
          className="object-contain opacity-80"
        />
      </div>
    );

  const renderSection = (key: string, mobile: boolean) => {
    const s = sectionsByKey.get(key);
    if (!s) return null;
    if (s.visible && !s.visible(teamData)) return null;

    const modern = !!config.modernCards;
    const headingClass = modern
      ? modernHeadingClass(mobile)
      : legacyHeadingClass(mobile);
    const logoSize = mobile ? 24 : 32;
    const borderDividerClass = modern
      ? "border-slate-200/80 dark:border-slate-700/80"
      : "border-gray-200";

    if (s.scheduleFrame) {
      return (
        <div
          key={s.key}
          className={`${modern ? MODERN_CARD_CLASS : LEGACY_CARD_CLASS} ${mobile ? "mx-2" : ""} ${s.containerClass}`}
          style={{
            ...(modern ? {} : LEGACY_CARD_STYLE),
            ...(mobile ? {} : { minWidth: "350px" }),
          }}
        >
          <div
            className={`border-b ${borderDividerClass} relative ${mobile ? "px-2 py-1 -mt-4" : "pt-0 px-3 pb-3 -mt-2"}`}
          >
            <h2 className={headingClass}>{s.heading}</h2>
            {s.watermark &&
              watermark(logoSize, {
                top: mobile ? "20px" : "-5px",
                right: "5px",
              })}
          </div>
          <div className={`border-b ${borderDividerClass}`}></div>
          <div
            className={
              mobile
                ? "px-1 pb-1 -mt-8 flex justify-center items-center min-h-[300px]"
                : "pt-0 px-3 pb-3 flex justify-center items-center min-h-[300px] -mt-6"
            }
          >
            {s.render(ctx)}
          </div>
        </div>
      );
    }

    return (
      <div
        key={s.key}
        className={`${modern ? MODERN_CARD_CLASS : LEGACY_CARD_CLASS} p-3 ${s.containerClass}`}
        style={modern ? undefined : LEGACY_CARD_STYLE}
      >
        <div className="relative">
          <h2 className={`${headingClass} mb-1 -mt-2`}>{s.heading}</h2>
          {s.watermark &&
            watermark(logoSize, { top: "0px", right: "-5px" })}
        </div>
        {s.render(ctx)}
      </div>
    );
  };

  const screenshotButton = (mobile: boolean) => (
    <div
      key="screenshot"
      className={mobile ? "flex justify-end px-2 mt-2" : "flex justify-end"}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsScreenshotModalOpen(true);
        }}
        className="flex items-center gap-2 px-3 py-2 text-xs bg-gray-700 text-white rounded-md hover:bg-gray-800 transition-colors border border-gray-700"
      >
        <Download className="h-3 w-3" />
        Download
      </button>
    </div>
  );

  type Stat = { value: string; label: string; title?: string };
  const statGroup = (stats: Stat[], mobile: boolean, grow = "flex-1") => (
    <div
      className={`${config.modernCards ? MODERN_NESTED_CARD_CLASS : LEGACY_CARD_CLASS} ${mobile ? `p-3 ${grow}` : "p-4"}`}
      style={config.modernCards ? undefined : LEGACY_CARD_STYLE}
    >
      <div className={mobile ? (stats.length > 2 ? "flex gap-2" : "flex gap-3") : "flex gap-4"}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={mobile ? "text-center flex-1" : "text-center"}
            title={stat.title}
          >
            <div
              className={`${mobile ? "text-base" : "text-lg"} font-semibold text-gray-700 dark:text-gray-200`}
            >
              {stat.value}
            </div>
            <div
              className={`${mobile ? "text-xs" : "text-sm"} text-gray-600 dark:text-gray-300 italic`}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // With a full-season record the box holds three stats; on a phone it
  // takes 3/5 of the row (the bid box keeps two) and says "Conf".
  const fullRecord = config.getFullRecord?.(teamData, season) ?? null;
  const recordStats = statGroup(
    fullRecord
      ? [
          { value: teamInfo.overall_record, label: "Regular", title: "Regular season, including any conference championship game" },
          { value: teamInfo.conference_record, label: isMobile ? "Conf" : "Conference" },
          { value: fullRecord, label: "Full", title: "Including bowl and College Football Playoff games" },
        ]
      : [
          { value: teamInfo.overall_record, label: "Overall" },
          { value: teamInfo.conference_record, label: "Conference" },
        ],
    isMobile,
    fullRecord ? "flex-[3]" : "flex-1",
  );
  const bidStats = statGroup(
    [
      { value: config.getBidDisplay(teamInfo), label: config.bidLabel },
      {
        value: teamInfo.average_seed ? teamInfo.average_seed.toFixed(1) : "-",
        label: "Avg Seed",
      },
    ],
    isMobile,
    fullRecord ? "flex-[2]" : "flex-1",
  );

  const teamTitle = (mobile: boolean) => (
    <div className={mobile ? "flex items-center gap-3" : "flex items-center gap-4"}>
      <TeamLogo
        logoUrl={teamInfo.logo_url}
        teamName={teamInfo.team_name}
        size={mobile ? 40 : 64}
        noLink
      />
      <div className="flex flex-col justify-center">
        <h1
          className={`${mobile ? "text-xl" : "text-2xl"} font-semibold leading-tight -mb-1`}
          style={{
            // Dark team colors vanish on the dark page; lift them to 4.5:1.
            // Too-light ones (Army's gold) darken on the light page.
            color: teamInfo.primary_color
              ? isDark
                ? ensureContrast(teamInfo.primary_color, "#0f172a")
                : teamAccentColor(teamInfo.primary_color, false)
              : undefined,
          }}
        >
          {teamInfo.team_name} {rankLabel}{" "}
          {/* Part of the heading, so it says what the page is ("Duke #3
              Basketball Projections"), in the smaller line's own style. */}
          <span
            className={`block font-normal text-gray-600 dark:text-gray-300 ${mobile ? "text-sm" : "text-base"} leading-tight`}
          >
            {season ? `${season} ` : ""}
            {SPORTS[config.sport].label} Projections
          </span>
        </h1>
      </div>
    </div>
  );

  const confLogo = (size: number) => (
    <div
      className={`flex flex-col items-center ${size > 32 ? "ml-4" : ""}`}
      title={teamInfo.conference}
    >
      <Image
        src={conferenceLogoUrl}
        alt={`${teamInfo.conference} logo`}
        width={size}
        height={size}
        // Shown `size` px tall at its own width: the widest conference logo
        // (Conference USA) is 4.7:1, so ask the optimizer for that width.
        sizes={`${Math.ceil(size * 4.7)}px`}
        className={`${size > 32 ? "h-12" : "h-8"} w-auto object-contain`}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );

  return (
    <ErrorBoundary level="page">
      <div className="container mx-auto px-4 pt-6 pb-2 md:pt-6 md:pb-3">
        <div className="space-y-3">
          {isMobile ? (
            <div className="space-y-2">
              {/* Mobile Header */}
              <div
                className={`${config.modernCards ? MODERN_CARD_CLASS : "bg-white dark:bg-slate-800 rounded-lg"} px-2 py-4`}
              >
                <div className="flex items-center justify-between mb-4">
                  {teamTitle(true)}
                  {confLogo(32)}
                </div>
                <div className="flex gap-2 -mt-2 mx-0">
                  {recordStats}
                  {bidStats}
                </div>
              </div>

              {config.mobileOrder.map((key) =>
                key === "screenshot"
                  ? screenshotButton(true)
                  : renderSection(key, true),
              )}
            </div>
          ) : (
            <div className="w-full">
              {/* Desktop Header */}
              <div
                className={`${config.modernCards ? MODERN_CARD_CLASS : "bg-white dark:bg-slate-800 rounded-lg"} p-4 mb-3`}
              >
                <div className="flex items-center justify-between">
                  {teamTitle(false)}
                  <div className="flex gap-4">
                    {recordStats}
                    {bidStats}
                  </div>
                  {confLogo(48)}
                </div>
              </div>

              <div className="grid gap-3 grid-cols-1 lg:grid-cols-3">
                <div className="space-y-3">
                  {config.desktopLeft.map((key) => renderSection(key, false))}
                  {screenshotButton(false)}
                </div>
                <div className="space-y-3 col-span-2">
                  {config.desktopRight.map((key) => renderSection(key, false))}
                </div>
              </div>
            </div>
          )}
        </div>

        {isScreenshotModalOpen && (
          <ScreenshotModal
            isOpen={isScreenshotModalOpen}
            onClose={() => setIsScreenshotModalOpen(false)}
            options={screenshotOptions}
            teamName={teamInfo.team_name}
            teamLogoUrl={teamInfo.logo_url}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
