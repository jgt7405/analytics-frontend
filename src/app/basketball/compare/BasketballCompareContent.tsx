"use client";

import BasketballCompareSchedulesChart from "@/components/features/basketball/compare-schedules";
import PageIntro from "@/components/layout/PageIntro";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { Download } from "@/components/ui/icons";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";
import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiUrl } from "@/api/urls";
import { logger } from "@/lib/logger";
import { handleListArrowKeys } from "@/lib/a11y/list-arrow-keys";
import { useCompareTracking } from "@/hooks/useCompareTracking";

// ============ MAIN PAGE COMPONENT ============

// Matches the gradient/border/shadow "card" look used across the
// modernized Wins/Standings/CWV/etc. pages (mirrors FootballCompareContent).
const CARD_CLASS =
  "relative isolate border border-slate-200/90 dark:border-slate-700/90 rounded-[1.25rem] bg-gradient-to-br from-white to-[#fbfdff] dark:from-[#111827] dark:to-[#0f172a] shadow-[0_22px_55px_-36px_rgb(15_23_42_/_0.36),0_8px_22px_-18px_rgb(15_23_42_/_0.24)] dark:shadow-[0_24px_58px_-34px_rgb(0_0_0_/_0.82)]";

interface Team {
  team_name: string;
  logo_url: string;
  conference: string;
  primary_color?: string;
  secondary_color?: string;
  kenpom_rank?: number;
}

interface BasketballTeamGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  opponent_primary_color?: string;
  location: string;
  status: string;
  rk50_win_prob?: number;
  team_conf?: string;
}

interface AllScheduleGame {
  team: string;
  opponent: string;
  opponent_primary_color?: string;
  rk50_win_prob: number;
  team_conf: string;
  team_conf_catg?: string;
  status: string;
}

interface TeamData {
  team_info: {
    team_name: string;
    logo_url: string;
    conference: string;
    primary_color?: string;
    secondary_color?: string;
    kenpom_rank?: number;
  };
  schedule: BasketballTeamGame[];
  all_schedule_data: AllScheduleGame[];
}

interface SelectedTeam {
  teamName: string;
  teamLogo: string;
  teamColor: string;
  teamConference: string;
  games: {
    date: string;
    opponent: string;
    opponentLogo?: string;
    opponentColor: string;
    winProb: number;
    status: string;
    location: string;
  }[];
  allScheduleData: {
    team: string;
    opponent: string;
    opponentColor: string;
    winProb: number;
    teamConference: string;
    teamConfCategory?: string;
    status: string;
  }[];
}

const MAX_TEAMS = 10;
// Each conference by its display name (current season) and its stored name
// (archived seasons): src/config/display-names.ts.
const PRIORITY_CONFERENCES = [
  "ACC",
  "Atlantic Coast",
  "Big 12",
  "Big East",
  "Big Ten",
  "SEC",
  "Southeastern",
];

const intro = (
  <PageIntro title="Compare College Basketball Schedules">
    Pick up to {MAX_TEAMS} teams to see their schedules side by side. Each game is placed by how hard it would be
    for the #50-rated team to win, so the tougher schedules stand out.
  </PageIntro>
);

export default function BasketballCompareContent() {
  const [availableConferences, setAvailableConferences] = useState<string[]>(
    [],
  );
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [selectedTeams, setSelectedTeams] = useState<SelectedTeam[]>([]);
  useCompareTracking("basketball", selectedTeams.map((t) => t.teamName));
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Team[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [highlightedTeam, setHighlightedTeam] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadTeamData = useCallback(
    async (teamName: string): Promise<TeamData | null> => {
      try {
        const [teamResponse, scheduleResponse] = await Promise.all([
          fetch(apiUrl("basketball.team", { team: teamName })),
          fetch(apiUrl("basketball.allScheduleData")),
        ]);
        if (!teamResponse.ok || !scheduleResponse.ok) return null;
        const [teamData, scheduleData] = await Promise.all([
          teamResponse.json(),
          scheduleResponse.json(),
        ]);
        return { ...teamData, all_schedule_data: scheduleData.data };
      } catch (error) {
        logger.error("Error loading team data:", error);
        return null;
      }
    },
    [],
  );

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const response = await fetch(apiUrl("basketball.teams"));
        const data = await response.json();

        if (data.data) {
          setAllTeams(data.data);
          const conferences = [
            ...new Set(data.data.map((team: Team) => team.conference)),
          ] as string[];

          // Sort conferences: priority first, then alphabetical
          const sorted = conferences.sort((a, b) => {
            const aIndex = PRIORITY_CONFERENCES.indexOf(a);
            const bIndex = PRIORITY_CONFERENCES.indexOf(b);

            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
            if (aIndex !== -1) return -1;
            if (bIndex !== -1) return 1;
            return a.localeCompare(b);
          });

          setAvailableConferences(sorted);
        }
      } catch (error) {
        logger.error("Error loading initial data:", error);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    loadInitialData();
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const results = allTeams
        .filter((team) => {
          const matchesName = team.team_name.toLowerCase().includes(query);
          return matchesName;
        })
        .sort((a, b) => {
          const aNameMatch = a.team_name.toLowerCase().indexOf(query);
          const bNameMatch = b.team_name.toLowerCase().indexOf(query);
          if (aNameMatch !== bNameMatch) return aNameMatch - bNameMatch;
          return a.team_name.localeCompare(b.team_name);
        });
      setSearchResults(results);
      setShowSearchResults(true);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
      setHighlightedTeam(null);
    }
  }, [searchQuery, allTeams]);

  const addTeam = async (team: Team) => {
    if (selectedTeams.length >= MAX_TEAMS) return;
    if (selectedTeams.some((t) => t.teamName === team.team_name)) return;

    const teamData = await loadTeamData(team.team_name);
    if (!teamData) return;

    const newTeam: SelectedTeam = {
      teamName: teamData.team_info.team_name,
      teamLogo: teamData.team_info.logo_url,
      teamColor: teamData.team_info.primary_color || "#9ca3af",
      teamConference: teamData.team_info.conference,
      games: teamData.schedule.map((game) => ({
        date: game.date,
        opponent: game.opponent,
        opponentLogo: game.opponent_logo,
        opponentColor: game.opponent_primary_color || "#9ca3af",
        winProb: game.rk50_win_prob || 0.5,
        status: game.status,
        location: game.location,
      })),
      allScheduleData: teamData.all_schedule_data.map((game) => ({
        team: game.team,
        opponent: game.opponent,
        opponentColor: game.opponent_primary_color || "#9ca3af",
        winProb: game.rk50_win_prob,
        teamConference: game.team_conf,
        teamConfCategory: game.team_conf_catg,
        status: game.status,
      })),
    };

    setSelectedTeams((prev) => [...prev, newTeam]);
    setHighlightedTeam(team.team_name);
    setTimeout(() => setHighlightedTeam(null), 2000);
  };

  const removeTeam = (teamName: string) => {
    setSelectedTeams((prev) => prev.filter((t) => t.teamName !== teamName));
  };

  const clearAllTeams = () => {
    setSelectedTeams([]);
  };

  const downloadChart = async () => {
    const chartElement = document.getElementById("basketball-compare-chart");
    if (!chartElement) return;

    try {
      // Export helpers load on demand, not with the page.
      const { expandExportClone, getFullContentWidth, getFullScreenshotDimensions } = await import("@/lib/export/layout");
      const { ensureHtml2Canvas } = await import("@/lib/export/capture");
      const { saveCanvasImage } = await import("@/lib/export/save");
      await ensureHtml2Canvas();

      // Helper function to convert image URL to base64
      const imageToBase64 = async (url: string): Promise<string> => {
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (error) {
          logger.warn(`Failed to load image: ${url}`, error);
          return url; // Fallback to original URL
        }
      };

      // Calculate width based on number of teams
      // Base margins: 100px left + 100px right, Column width: 130px per team
      const TEAM_COLUMN_WIDTH = 130;
      const MARGIN_LEFT = 100;
      const MARGIN_RIGHT = 100;
      const chartWidth = Math.max(
        MARGIN_LEFT + selectedTeams.length * TEAM_COLUMN_WIDTH + MARGIN_RIGHT,
        getFullContentWidth(chartElement),
      );
      const WRAPPER_PADDING = 20;
      const totalWidth = chartWidth + WRAPPER_PADDING * 2;

      // Clone the chart element WITHOUT adding to DOM yet
      const chartClone = chartElement.cloneNode(true) as HTMLElement;
      expandExportClone(chartElement, chartClone);

      // Create wrapper with calculated width
      const wrapper = document.createElement("div");
      wrapper.style.cssText = `
        position: fixed;
        left: -9999px;
        top: 0;
        background: white;
        padding: ${WRAPPER_PADDING}px;
        width: ${totalWidth}px;
      `;

      // Add header
      const header = document.createElement("div");
      header.style.cssText = `
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid #e5e7eb;
      `;

      const logo = document.createElement("img");
      logo.src = "/images/JThom_Logo.png";
      logo.style.cssText = `height: 50px; width: auto;`;

      const title = document.createElement("div");
      title.textContent = "Schedule Comparison";
      title.style.cssText = `
        flex: 1;
        text-align: center;
        font-size: 18px;
        font-weight: 500;
        color: #1f2937;
      `;

      const date = document.createElement("div");
      date.textContent = new Date().toLocaleDateString();
      date.style.cssText = `font-size: 12px; color: #6b7280; white-space: nowrap;`;

      header.appendChild(logo);
      header.appendChild(title);
      header.appendChild(date);
      wrapper.appendChild(header);
      wrapper.appendChild(chartClone);

      // NOW add to DOM only for html2canvas rendering
      document.body.appendChild(wrapper);

      // Wait for initial render
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Find all img tags and convert to base64
      const images = wrapper.querySelectorAll("img");
      const imagePromises: Promise<void>[] = [];

      images.forEach((img) => {
        imagePromises.push(
          (async () => {
            try {
              const base64 = await imageToBase64(img.src);
              img.src = base64;
            } catch (error) {
              logger.warn(`Failed to convert image to base64:`, error);
            }
          })(),
        );
      });

      await Promise.all(imagePromises);

      // Wait for images to load
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Render with html2canvas
      const captureSize = getFullScreenshotDimensions(wrapper);
      const canvas = await (
        window.html2canvas as (
          element: HTMLElement,
          options: object,
        ) => Promise<HTMLCanvasElement>
      )(wrapper, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        fontTimeout: 3000,
        width: captureSize.width,
        height: captureSize.height,
        scrollX: 0,
        scrollY: 0,
      });

      // Remove from DOM IMMEDIATELY after rendering - before any styles affect live page
      document.body.removeChild(wrapper);

      await saveCanvasImage(
        canvas,
        `basketball-compare-${new Date().toISOString().split("T")[0]}.png`,
        "Basketball Comparison",
      );
    } catch (error) {
      logger.error("Download error:", error);
      alert("Failed to download chart. Please try again.");
    }
  };

  const selectedTeamNames = new Set(selectedTeams.map((t) => t.teamName));

  // Organize teams by conference in priority order
  const conferenceGroups = useMemo(() => {
    const groups: Record<string, Team[]> = {};

    availableConferences.forEach((conf) => {
      groups[conf] = allTeams.filter((team) => team.conference === conf);
    });

    return groups;
  }, [availableConferences, allTeams]);

  if (isLoadingInitial) {
    return (
      <PageLayoutWrapper title="Compare Schedules" hideTitle isLoading={true}>
        <div className={cn(CARD_CLASS, "p-4 md:p-6")}>
          {intro}
          <div className="flex min-h-screen justify-center py-12">
            <LoadingSpinner />
          </div>
        </div>
      </PageLayoutWrapper>
    );
  }

  return (
    <PageLayoutWrapper title="Compare Schedules" hideTitle isLoading={false}>
      <ErrorBoundary level="page">
        <div className={cn(CARD_CLASS, "p-4 md:p-6")}>
        {intro}
        <div className="space-y-0">
          {/* Scrollable Conference Cards with Team Logos */}
          <div
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 p-3 overflow-hidden"
            data-debug="Conference Cards Section"
          >
            <div ref={scrollContainerRef} className="overflow-x-auto pb-1">
              <div className="flex gap-3">
                {availableConferences.map((conference, index) => {
                  // Sort teams alphabetically within each conference
                  const sortedTeams = [...conferenceGroups[conference]].sort(
                    (a, b) => a.team_name.localeCompare(b.team_name),
                  );

                  return (
                    <div
                      key={conference}
                      className="flex-shrink-0 flex items-start gap-3"
                    >
                      {index > 0 && (
                        <div className="w-px bg-gray-300 flex-shrink-0 self-stretch"></div>
                      )}
                      <div>
                        <h3 className="text-xs text-gray-700 dark:text-gray-200 mb-2 px-1 font-normal border-b border-gray-200 dark:border-gray-600 pb-2 text-center min-w-20">
                          {conference}
                        </h3>
                        <div
                          className="grid gap-1"
                          style={{
                            gridTemplateRows: "repeat(6, minmax(0, 1fr))",
                            gridAutoFlow: "column",
                          }}
                        >
                          {sortedTeams.map((team) => {
                            const isSelected = selectedTeamNames.has(
                              team.team_name,
                            );
                            const isDisabled =
                              !isSelected && selectedTeams.length >= MAX_TEAMS;
                            const isHighlighted =
                              highlightedTeam === team.team_name;

                            return (
                              <button
                                key={team.team_name}
                                onClick={() => {
                                  if (isSelected) {
                                    removeTeam(team.team_name);
                                  } else {
                                    addTeam(team);
                                  }
                                }}
                                disabled={isDisabled}
                                title={team.team_name}
                                className={`relative w-10 h-10 rounded-lg border-2 transition-all flex-shrink-0 overflow-hidden ${
                                  isSelected
                                    ? "border-[rgb(0,151,178)] shadow-lg ring-2 ring-[rgb(0,151,178)] ring-offset-1"
                                    : isHighlighted
                                      ? "border-[rgb(0,151,178)] shadow-lg scale-110"
                                      : isDisabled
                                        ? "bg-gray-100 dark:bg-slate-700 border-gray-200 dark:border-gray-600 cursor-not-allowed opacity-50"
                                        : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-[rgb(0,151,178)] hover:shadow-md"
                                }`}
                              >
                                <Image
                                  src={team.logo_url}
                                  alt={team.team_name}
                                  fill
                                  className="object-contain p-1"
                                  sizes="40px"
                                />
                                {isSelected && (
                                  <div className="absolute top-0 right-0 w-3 h-3 bg-[rgb(0,151,178)] rounded-full flex items-center justify-center">
                                    <div className="text-white text-[8px] font-bold">
                                      ✓
                                    </div>
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div
            className="relative w-72 mb-0"
            ref={searchRef}
            data-debug="Search Bar Container"
            onKeyDown={handleListArrowKeys}
          >
            <input
              type="text"
              placeholder="Search teams..."
              aria-label="Search teams"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200/90 dark:border-slate-700/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgb(0,151,178)] m-0"
            />

            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/90 rounded-xl shadow-lg z-40 max-h-96 overflow-y-auto [&>button]:border-0">
                {searchResults.map((team) => {
                  const isSelected = selectedTeamNames.has(team.team_name);
                  const isDisabled =
                    !isSelected && selectedTeams.length >= MAX_TEAMS;

                  return (
                    <button
                      key={team.team_name}
                      onClick={() => {
                        addTeam(team);
                        setSearchQuery("");
                      }}
                      disabled={isDisabled}
                      className={`w-full flex items-center gap-3 px-3 py-2 transition-colors text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[rgb(0,151,178)] border-0 ${
                        isSelected
                          ? "bg-[rgb(0,151,178)] text-white"
                          : isDisabled
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      <div className="relative w-6 h-6 flex-shrink-0">
                        <Image
                          src={team.logo_url}
                          alt=""
                          fill
                          className="object-contain"
                          sizes="24px"
                        />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium">
                          {team.team_name}
                        </div>
                      </div>
                      {isSelected && <span className="text-lg">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {showSearchResults && searchResults.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/90 rounded-xl shadow-lg p-3 text-center text-xs text-gray-500 dark:text-gray-300 z-40">
                No teams found
              </div>
            )}
          </div>

          {/* Selected Teams Summary */}
          {selectedTeams.length > 0 && (
            <div
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 p-3 -mt-10"
              data-debug="Selected Teams Section"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold">
                  Selected Teams ({selectedTeams.length}/{MAX_TEAMS})
                </h2>
                <button
                  onClick={clearAllTeams}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-red-400/50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedTeams.map((team) => (
                  <div
                    key={team.teamName}
                    style={{ borderColor: team.teamColor || "rgb(148 163 184 / 0.6)" }}
                    className="flex items-center gap-1 rounded-full border-2 bg-gray-100 px-2 py-1 text-xs dark:bg-slate-900/60"
                  >
                    <div className="relative w-4 h-4">
                      <Image
                        src={team.teamLogo}
                        alt={team.teamName}
                        fill
                        className="object-contain"
                        sizes="16px"
                      />
                    </div>
                    <span className="text-gray-700 dark:text-gray-200">{team.teamName}</span>
                    <button
                      onClick={() => removeTeam(team.teamName)}
                      className="ml-1 text-gray-500 dark:text-gray-300 hover:text-red-600 font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comparison Chart */}
          {selectedTeams.length > 0 && (
            <>
              <div
                id="basketball-compare-chart"
                className="-mt-6"
                data-debug="Chart Container"
              >
                <BasketballCompareSchedulesChart teams={selectedTeams} />
              </div>

              <div
                className="flex justify-end gap-3"
                data-debug="Download Button Section"
              >
                <button
                  onClick={downloadChart}
                  className="px-3 py-2 text-xs bg-gray-700 text-white rounded-md hover:bg-gray-800 flex items-center gap-2 transition-colors border border-gray-700"
                >
                  <Download className="w-4 h-4" />
                  Download Chart
                </button>
              </div>
            </>
          )}

          {selectedTeams.length === 0 && (
            <div
              className="bg-gray-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-8 text-center text-sm"
              data-debug="Empty State Section"
            >
              <p className="text-gray-500 dark:text-gray-300">
                Select teams above or use search to compare their schedules
              </p>
            </div>
          )}
        </div>
        </div>
      </ErrorBoundary>
    </PageLayoutWrapper>
  );
}
