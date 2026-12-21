"use client";

import FootballCompareSchedulesChart from "@/components/features/football/compare-schedules";
import RankQuickSelect from "@/components/features/football/compare-schedules/RankQuickSelect";
import { buildRankedLists } from "@/components/features/football/compare-schedules/rank-select";
import type { TeamSchedule } from "@/components/features/football/compare-schedules/types";
import { useFootballCompositeRatings } from "@/hooks/useFootballCompositeRatings";
import { useFootballTWV } from "@/hooks/useFootballTWV";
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

// Matches the gradient/border/shadow "card" look used across the
// modernized Wins/Standings/CWV/etc. pages.
const CARD_CLASS =
  "relative border border-slate-200/90 dark:border-slate-700/90 rounded-[1.25rem] bg-gradient-to-br from-white to-[#fbfdff] dark:from-[#111827] dark:to-[#0f172a] shadow-[0_22px_55px_-36px_rgb(15_23_42_/_0.36),0_8px_22px_-18px_rgb(15_23_42_/_0.24)] dark:shadow-[0_24px_58px_-34px_rgb(0_0_0_/_0.82)]";

const TITLE_CLASS =
  "text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300";

interface Team {
  team_name: string;
  logo_url: string;
  conference: string;
  primary_color?: string;
  secondary_color?: string;
  sagarin_rank?: number;
}

interface FootballTeamGame {
  date: string;
  opponent: string;
  opponent_logo?: string;
  opponent_primary_color?: string;
  location: string;
  status: string;
  sag12_win_prob?: number | null;
  team_conf?: string;
  team_conf_catg?: string;
}

interface AllScheduleGame {
  team: string;
  opponent: string;
  opponent_primary_color?: string;
  sag12_win_prob: number;
  team_conf: string;
  team_conf_catg: string;
  status: string;
}

interface TeamData {
  team_info: {
    team_name: string;
    logo_url: string;
    conference: string;
    primary_color?: string;
    secondary_color?: string;
    sagarin_rank?: number;
  };
  schedule: FootballTeamGame[];
  all_schedule_data: AllScheduleGame[];
  // Bowl and CFP games: the team's own, and every team's.
  postseason_schedule?: FootballTeamGame[];
  all_postseason_data?: AllScheduleGame[];
}

const MAX_SELECTED_TEAMS = 12;
// Each conference by its display name (current season) and its stored name
// (archived seasons): src/config/display-names.ts.
const PRIORITY_CONFERENCES = [
  "ACC",
  "Atlantic Coast",
  "Big 12",
  "Big Ten",
  "Independent",
  "SEC",
  "Southeastern",
];

function toGame(game: FootballTeamGame): TeamSchedule["games"][number] {
  return {
    date: game.date,
    opponent: game.opponent,
    opponentLogo: game.opponent_logo,
    opponentColor: game.opponent_primary_color || "#9ca3af",
    winProb: game.sag12_win_prob || 0.5,
    status: game.status,
    location: game.location,
  };
}

function toLeagueGame(game: AllScheduleGame): TeamSchedule["allScheduleData"][number] {
  return {
    team: game.team,
    opponent: game.opponent,
    opponentColor: game.opponent_primary_color || "#9ca3af",
    winProb: game.sag12_win_prob,
    teamConference: game.team_conf,
    teamConfCategory: game.team_conf_catg,
    status: game.status,
  };
}

function toSelectedTeam(teamData: TeamData): TeamSchedule {
  return {
    teamName: teamData.team_info.team_name,
    teamLogo: teamData.team_info.logo_url,
    teamColor: teamData.team_info.primary_color || "#000000",
    teamConference: teamData.team_info.conference,
    games: teamData.schedule.map(toGame),
    allScheduleData: teamData.all_schedule_data.map(toLeagueGame),
    // A postseason game without a rating has no difficulty to place it by.
    postseasonGames: teamData.postseason_schedule?.filter((g) => g.sag12_win_prob).map(toGame),
    allPostseasonData: teamData.all_postseason_data?.map(toLeagueGame),
  };
}

export default function FootballCompareContent() {
  const [availableConferences, setAvailableConferences] = useState<string[]>(
    []
  );
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [selectedTeams, setSelectedTeams] = useState<TeamSchedule[]>([]);
  const markRankAdd = useCompareTracking("football", selectedTeams.map((t) => t.teamName));
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [teamDataCache, setTeamDataCache] = useState<{
    [key: string]: TeamData;
  }>({});
  const [loadingTeams, setLoadingTeams] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Team[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [highlightedTeam, setHighlightedTeam] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Quick select (top N / ranks X-Y by rating, TWV, AP or CFP).
  const composite = useFootballCompositeRatings();
  const twv = useFootballTWV("All Teams");
  const rankedLists = useMemo(
    () => buildRankedLists(composite.data?.teams, twv.data?.data),
    [composite.data?.teams, twv.data?.data],
  );

  const loadTeamData = useCallback(
    async (teamName: string): Promise<TeamData | null> => {
      if (teamDataCache[teamName]) {
        return teamDataCache[teamName];
      }

      try {
        const response = await fetch(
          apiUrl("football.team", { team: teamName })
        );
        const data = await response.json();
        setTeamDataCache((prev) => ({ ...prev, [teamName]: data }));
        return data;
      } catch (error) {
        logger.error("Error loading team data:", error);
        return null;
      }
    },
    [teamDataCache]
  );

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const response = await fetch(apiUrl("football.teams"));
        const data = await response.json();

        if (data.data) {
          setAllTeams(data.data);
          const conferences = [
            ...new Set(data.data.map((team: Team) => team.conference)),
          ] as string[];

          const sortedConferences = conferences
            .filter((conf) => conf !== "FCS")
            .sort((a, b) => {
              const aIndex = PRIORITY_CONFERENCES.indexOf(a);
              const bIndex = PRIORITY_CONFERENCES.indexOf(b);

              if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
              if (aIndex !== -1) return -1;
              if (bIndex !== -1) return 1;
              return a.localeCompare(b);
            });

          setAvailableConferences(sortedConferences);
        }
      } catch (error) {
        logger.error("Error loading initial data:", error);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    loadInitialData();
  }, []);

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

  const handleTeamClick = async (team: Team) => {
    const isSelected = selectedTeams.some((t) => t.teamName === team.team_name);

    if (isSelected) {
      setSelectedTeams((prev) =>
        prev.filter((t) => t.teamName !== team.team_name)
      );
      return;
    }

    if (selectedTeams.length >= MAX_SELECTED_TEAMS) {
      return;
    }

    setLoadingTeams((prev) => new Set([...prev, team.team_name]));

    const teamData = await loadTeamData(team.team_name);
    setLoadingTeams((prev) => {
      const next = new Set(prev);
      next.delete(team.team_name);
      return next;
    });

    if (!teamData) return;

    setSelectedTeams((prev) => [...prev, toSelectedTeam(teamData)]);
    setHighlightedTeam(team.team_name);
    setTimeout(() => setHighlightedTeam(null), 2000);
  };

  // Adds these teams after the current selection, in the given (rank)
  // order. Already-selected teams stay where they are; stops at the limit.
  const addTeamsInOrder = async (teamNames: string[]) => {
    const already = new Set(selectedTeams.map((t) => t.teamName));
    const names = teamNames
      .filter((name) => !already.has(name))
      .slice(0, MAX_SELECTED_TEAMS - selectedTeams.length);
    if (names.length === 0) return;
    setLoadingTeams((prev) => new Set([...prev, ...names]));
    const results = await Promise.all(names.map((name) => loadTeamData(name)));
    setLoadingTeams((prev) => {
      const next = new Set(prev);
      names.forEach((name) => next.delete(name));
      return next;
    });
    const added = results.filter((data): data is TeamData => data !== null).map(toSelectedTeam);
    if (added.length) markRankAdd();
    setSelectedTeams((prev) => {
      const present = new Set(prev.map((t) => t.teamName));
      const fresh = added.filter((t) => !present.has(t.teamName));
      return [...prev, ...fresh].slice(0, MAX_SELECTED_TEAMS);
    });
  };

  const removeTeam = (teamName: string) => {
    setSelectedTeams((prev) => prev.filter((t) => t.teamName !== teamName));
  };

  const clearAllTeams = () => {
    setSelectedTeams([]);
  };

  const downloadChart = async () => {
    try {
      // Export helpers load on demand, not with the page.
      const { downloadCompareChart } = await import("@/lib/export/compare-chart");
      await downloadCompareChart({
        chartId: "football-compare-chart",
        title: "Schedule Difficulty Comparison",
        logoSrc: "/images/JThom_Logo_Football.png",
        filename: `football-compare-${new Date().toISOString().split("T")[0]}`,
      });
    } catch (error) {
      logger.error("Download error:", error);
      alert("Failed to download chart. Please try again.");
    }
  };

  const selectedTeamNames = new Set(selectedTeams.map((t) => t.teamName));

  if (isLoadingInitial) {
    return (
      <PageLayoutWrapper title="Compare Schedules" hideTitle isLoading={true}>
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      </PageLayoutWrapper>
    );
  }

  return (
    <PageLayoutWrapper title="Compare Schedules" hideTitle isLoading={false}>
      <ErrorBoundary level="page">
        <div className={cn(CARD_CLASS, "p-4 md:p-6")}>
        <h1 className={cn(TITLE_CLASS, "mb-4")} data-screenshot-hide="true">
          Compare Schedules
        </h1>
        <RankQuickSelect
          rankings={rankedLists}
          isLoading={composite.isLoading || twv.isLoading || loadingTeams.size > 0}
          maxTeams={MAX_SELECTED_TEAMS}
          selectedTeamNames={selectedTeams.map((t) => t.teamName)}
          onAdd={addTeamsInOrder}
        />
        <div className="space-y-0">
          {/* Scrollable Conference Cards with Team Logos */}
          <div
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 p-3 overflow-hidden"
            data-debug="Conference Cards Section"
          >
            <div className="overflow-x-auto pb-1">
              <div className="flex gap-3">
                {availableConferences.map((conference, index) => {
                  const teamsInConf = allTeams
                    .filter((team) => team.conference === conference)
                    .sort((a, b) => a.team_name.localeCompare(b.team_name));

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
                          {teamsInConf.map((team) => {
                            const isSelected = selectedTeamNames.has(
                              team.team_name,
                            );
                            const isDisabled =
                              !isSelected && selectedTeams.length >= MAX_SELECTED_TEAMS;
                            const isHighlighted = highlightedTeam === team.team_name;

                            return (
                              <button
                                key={team.team_name}
                                onClick={() => handleTeamClick(team)}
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
                                {loadingTeams.has(team.team_name) && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-slate-800 bg-opacity-60">
                                    <div className="w-2 h-2 border border-[rgb(0,151,178)] border-t-transparent rounded-full animate-spin" />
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
                    !isSelected && selectedTeams.length >= MAX_SELECTED_TEAMS;

                  return (
                    <button
                      key={team.team_name}
                      onClick={() => {
                        handleTeamClick(team);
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
                  Selected Teams ({selectedTeams.length}/{MAX_SELECTED_TEAMS})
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
                id="football-compare-chart"
                className="-mt-6"
                data-debug="Chart Container"
              >
                <FootballCompareSchedulesChart teams={selectedTeams} />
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
