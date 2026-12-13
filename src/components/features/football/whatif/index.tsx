"use client";

// Football What If Calculator: pick game winners and see how each team's
// chances of playing for its conference title and making the CFP change.
// Table rows and game lists come from data.ts; the picker tiles are GameTile,
// the results card is ResultsCard.

import ConferenceSelector from "@/components/common/ConferenceSelector";
import TeamMultiSearch from "@/components/common/TeamMultiSearch";
import FootballGameImpactBoard from "@/components/features/football/FootballGameImpactBoard";
import { useFootballCFP } from "@/hooks/useFootballCFP";
import { useFootballConfData } from "@/hooks/useFootballConfData";
import { useFootballFutureGames } from "@/hooks/useFootballFutureGames";
import {
  GameSelection,
  useFootballWhatIf,
  WhatIfResponse,
} from "@/hooks/useFootballWhatIf";
import { cn } from "@/lib/utils";
import { conferenceLabel } from "@/lib/display-names";
import { whatIfConference } from "@/lib/whatif-conferences";
import { AllTeamCFPEntry, TitleSeedRow, WhatIfGame, WhatIfTeamResult } from "@/types/football";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_CONFERENCES,
  CARD_CLASS,
  DEFAULT_CONFERENCE,
  TEAL_COLOR,
  WHATIF_FORMAT,
  confChampRows,
  currentCFPRows,
  filterGames,
  groupByDate,
  pickedOutcomes,
  seedingRows,
  teamNames,
  titleWinRows,
  whatIfCFPRows,
} from "./data";
import GameTile from "./GameTile";
import ResultsCard from "./ResultsCard";
import dynamic from "next/dynamic";

// Loaded on first open: the modal and the export code behind it aren't part
// of the page's first-load JS.
const ScreenshotModal = dynamic(() => import("@/components/common/ScreenshotModal"), {
  ssr: false,
});


export default function FootballWhatIfContent({
  initialConference,
}: {
  /** Conference from ?conf=, resolved on the server so the first HTML
   *  already shows it (page.tsx). */
  initialConference?: string | null;
} = {}) {
  const searchParams = useSearchParams();
  const [selectedConference, setSelectedConference] = useState<string>(
    initialConference ?? DEFAULT_CONFERENCE,
  );
  // Whether the URL names a conference: the heading then names it too, as the
  // page title does (page.tsx generateMetadata).
  const [conferenceInUrl, setConferenceInUrl] = useState(!!initialConference);
  const [showAllCFPTeams, setShowAllCFPTeams] = useState(false);
  const [gameFilter, setGameFilter] = useState<"conference" | "all">("conference");
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [teamSearchActivated, setTeamSearchActivated] = useState(false);
  const [gameSelections, setGameSelections] = useState<Map<number, string>>(
    new Map()
  );
  const [calculatedSelections, setCalculatedSelections] = useState<
    Map<number, string>
  >(new Map());
  const [games, setGames] = useState<WhatIfGame[]>([]);
  const [currentProjections, setCurrentProjections] = useState<
    WhatIfTeamResult[]
  >([]);
  const [whatIfResults, setWhatIfResults] = useState<WhatIfTeamResult[]>([]);
  const [allTeamsWhatIfCFP, setAllTeamsWhatIfCFP] = useState<AllTeamCFPEntry[]>([]);
  // Title-win and CFP-seed odds (title-game format): current values from the
  // page load, current + what-if after a calculation.
  const [titleSeeds, setTitleSeeds] = useState<TitleSeedRow[]>([]);
  const isAllConferences = selectedConference === ALL_CONFERENCES;
  // All Conferences has no conference to narrow the CFP table to.
  const showAllCFP = showAllCFPTeams || isAllConferences;
  // Lazy-load these heavy queries: only fetch when their feature is actually used.
  // "All Teams" CFP is only needed when the "show all teams" toggle is on; the full
  // FBS future-games list is only needed for the "all games" filter or team search.
  const { data: allCFPResponse, isLoading: isLoadingAllCFP } = useFootballCFP(
    "All Teams",
    undefined,
    undefined,
    showAllCFP
  );
  const { data: allFutureGamesData, isLoading: isLoadingAllGames } =
    useFootballFutureGames(gameFilter === "all" || teamSearchActivated);
  // Loading from the first render when a conference is selected (always, on
  // arrival): starting false drew an empty results card for one frame, then
  // the skeleton, then the tables, pushing the text below down twice
  // (Search Console CLS 0.20 on desktop, Dec 2026).
  const [isLoadingData, setIsLoadingData] = useState(() => Boolean(selectedConference));
  const [isScreenshotModalOpen, setIsScreenshotModalOpen] = useState(false);
  const [isScreenshotMode, setIsScreenshotMode] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);

  // Fetch conference list
  const { data: conferenceData, isLoading: isLoadingConferences } =
    useFootballConfData();

  // What-if mutation
  const whatIfMutation = useFootballWhatIf();

  // Extract conferences from API response
  const conferenceNames =
    conferenceData?.data
      ?.map((conf) => conf.conference_name)
      .filter((name) => name !== "All_Teams" && name !== "FCS")
      .sort() || [];
  const conferences =
    WHATIF_FORMAT === "conference-title-games" && conferenceNames.length
      ? [ALL_CONFERENCES, ...conferenceNames]
      : conferenceNames;

  useEffect(() => {
    const confParam = searchParams.get("conf");
    if (confParam) {
      // Stored names from older links (?conf=Southeastern) become the name
      // the selector shows (SEC).
      setSelectedConference(conferenceLabel("football", confParam.replace(/_/g, " ")));
      setConferenceInUrl(true);
    }
  }, [searchParams]);

  // Load games and current projections when conference is selected
  useEffect(() => {
    if (selectedConference) {
      setIsLoadingData(true);

      whatIfMutation.mutate(
        { conference: selectedConference, selections: [] },
        {
          onSuccess: (response: WhatIfResponse) => {
            setCurrentProjections(response.current_projections || []);
            setGames(response.games || []);
            setTitleSeeds(response.title_and_seeds || []);
            setIsLoadingData(false);
          },
          onError: () => {
            setIsLoadingData(false);
          },
        }
      );
    } else {
      setGames([]);
      setCurrentProjections([]);
      setWhatIfResults([]);
      setIsLoadingData(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConference]);

  const handleConferenceChange = (conference: string) => {
    setSelectedConference(conference);
    // Keep the URL on the chosen conference so it can be shared or
    // bookmarked; each FBS conference has its own indexable view at it.
    // history.replaceState updates useSearchParams without a server round trip.
    const params = new URLSearchParams(window.location.search);
    if (conference === ALL_CONFERENCES) {
      params.delete("conf");
    } else {
      params.set("conf", conference);
    }
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    setConferenceInUrl(conference !== ALL_CONFERENCES);
    // Pending game selections are intentionally kept across conference
    // switches - the user can clear them via "Clear Selections" (handleReset)
    // once they get to the new conference. Only the calculated results are
    // cleared here, since those are tied to the conference just left.
    setCalculatedSelections(new Map());
    setWhatIfResults([]);
    setAllTeamsWhatIfCFP([]);
    setGames([]);
    setCurrentProjections([]);
    setTitleSeeds([]);
  };

  const handleGameSelection = (gameId: number, winnerId: string) => {
    const newSelections = new Map(gameSelections);
    if (newSelections.get(gameId) === winnerId) {
      newSelections.delete(gameId);
    } else {
      newSelections.set(gameId, winnerId);
    }
    setGameSelections(newSelections);
  };

  const handleCalculateImpact = () => {
    if (!selectedConference || gameSelections.size === 0) return;

    const selectionSnapshot = new Map(gameSelections);
    const selections: GameSelection[] = Array.from(
      selectionSnapshot.entries()
    ).map(([game_id, winner_team_id]) => ({
      game_id,
      winner_team_id: String(winner_team_id),
    }));

    whatIfMutation.mutate(
      { conference: selectedConference, selections },
      {
        onSuccess: (response: WhatIfResponse) => {
          setWhatIfResults(response.data);
          setAllTeamsWhatIfCFP(response.all_teams_whatif_cfp || []);
          if (response.title_and_seeds?.length) setTitleSeeds(response.title_and_seeds);
          setCalculatedSelections(selectionSnapshot);
        },
      }
    );
  };

  const handleReset = () => {
    setGameSelections(new Map());
    setCalculatedSelections(new Map());
    setWhatIfResults([]);
    setAllTeamsWhatIfCFP([]);
  };

  const handleCloseScreenshotModal = () => {
    setIsScreenshotModalOpen(false);
    setIsScreenshotMode(false);
  };

  const handleOpenScreenshotModal = () => {
    setIsScreenshotMode(true);
    setIsScreenshotModalOpen(true);
  };

  // Prepare data for the tables
  const currentTableData = useMemo(
    () => confChampRows(currentProjections, "current"),
    [currentProjections],
  );

  const whatIfTableData = useMemo(
    () => (whatIfResults.length === 0 ? undefined : confChampRows(whatIfResults, "whatif")),
    [whatIfResults],
  );

  const whatIfCFPTableData = useMemo(
    () => whatIfCFPRows(whatIfResults, allTeamsWhatIfCFP, showAllCFP),
    [whatIfResults, allTeamsWhatIfCFP, showAllCFP],
  );

  const currentCFPTableData = useMemo(() => {
    const rows = currentCFPRows(currentProjections, allCFPResponse?.data, showAllCFP);
    if (!isAllConferences) return rows;
    // All Conferences: only teams with a chance now or after the picks, not
    // every FBS team at 0%.
    const whatIfChance = new Set(
      (whatIfCFPTableData ?? []).filter((r) => r.whatIfProb > 0).map((r) => r.team_name),
    );
    return (rows as { team_name: string; currentProb: number }[]).filter(
      (r) => r.currentProb > 0 || whatIfChance.has(r.team_name),
    ) as typeof rows;
  }, [currentProjections, allCFPResponse, showAllCFP, isAllConferences, whatIfCFPTableData]);

  // All Conferences returns no conference rows, only the all-teams lists.
  const hasWhatIf = whatIfResults.length > 0 || (isAllConferences && allTeamsWhatIfCFP.length > 0);

  const titleCurrentData = useMemo(
    () => titleWinRows(titleSeeds, selectedConference, "current"),
    [titleSeeds, selectedConference],
  );
  const titleWhatIfData = useMemo(
    () => (hasWhatIf ? titleWinRows(titleSeeds, selectedConference, "whatif") : undefined),
    [titleSeeds, selectedConference, hasWhatIf],
  );
  const seedTableRows = useMemo(
    () => seedingRows(titleSeeds, selectedConference, showAllCFP),
    [titleSeeds, selectedConference, showAllCFP],
  );

  // Determine the game pool based on filter + team search
  const allFutureGames: WhatIfGame[] = allFutureGamesData?.games || [];

  const allTeamNames = useMemo(() => teamNames(games, allFutureGames), [games, allFutureGames]);

  const filteredGames = useMemo(
    () => filterGames(games, allFutureGames, gameFilter, selectedTeams),
    [games, allFutureGames, gameFilter, selectedTeams],
  );

  const gamesByDate = groupByDate(filteredGames);

  // Selected games with full game details (search across all available pools)
  const selectedGamesWithDetails = useMemo(
    () => pickedOutcomes(calculatedSelections, games, allFutureGames),
    [calculatedSelections, games, allFutureGames],
  );


  const headingConference = conferenceInUrl ? whatIfConference(selectedConference) : null;

  return (
    <div className="container mx-auto px-4 py-4 md:py-6">
      <div className="mb-2 page-header">
        <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
          {headingConference
            ? `${headingConference} Championship Scenarios & Tiebreaker Calculator`
            : "CFP Simulator & Predictor"}
        </h1>
      </div>
      <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
        {headingConference
          ? `See how game outcomes change each ${headingConference} team's chances of reaching the ${headingConference} Championship Game and making the CFP.`
          : "See how game outcomes impact team's probabilities to make conference championship game and CFP."}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Conference & Game Selection */}
        <div className="lg:col-span-1">
          <div className={cn(CARD_CLASS, "p-6 sticky top-6 flex flex-col h-fit max-h-[calc(100vh-120px)]")}>
            {/* Top Section: Conference Dropdown */}
            <div className="mb-4">
              <ConferenceSelector
                conferences={conferences}
                selectedConference={selectedConference}
                onChange={handleConferenceChange}
                loading={isLoadingConferences}
                disabled={isLoadingConferences}
                inline
              />
            </div>

            <div className="mb-2 flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">Select Games</h2>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {gameSelections.size}{" "}
                {gameSelections.size === 1 ? "game" : "games"} selected
              </p>
              {gameSelections.size > 0 && (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1 bg-transparent border-0 p-0 text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                  title="Clear all selections"
                  aria-label="Clear all selections"
                >
                  <span className="leading-none">✕</span>
                  <span className="text-xs">Clear Selections</span>
                </button>
              )}
            </div>

            {/* Games filter toggle + team search */}
            <div className="mb-3 flex flex-col gap-2">
              <div className={cn("flex items-center gap-2", isAllConferences && "hidden")}>
                <button
                  onClick={() => setGameFilter(gameFilter === "all" ? "conference" : "all")}
                  className="px-3 py-2 border rounded transition-colors text-sm bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  {gameFilter === "all" ? "Show Conference Teams" : "Show All Teams"}
                </button>
              </div>
              <TeamMultiSearch
                teamNames={allTeamNames}
                selectedTeams={selectedTeams}
                onChange={setSelectedTeams}
                onActivate={() => setTeamSearchActivated(true)}
                placeholder="Search by team..."
              />
            </div>

            {/* Explainer text */}
            <p className="text-xs text-gray-600 dark:text-gray-300 mb-4">
              Percentage represents probability team will win based on composite
              of multiple college football rating models.
            </p>

            {/* Future Games List - Scrollable */}
            <div className="flex-1 overflow-y-auto mb-4 pr-2">
              {!selectedConference && gameFilter === "conference" && selectedTeams.length === 0 && (
                <p className="text-gray-500 dark:text-gray-300 text-center py-8 text-sm">
                  Select a conference to view games
                </p>
              )}
              {selectedConference && isLoadingData && gameFilter === "conference" && selectedTeams.length === 0 && (
                <p className="text-gray-500 dark:text-gray-300 text-center py-8 text-sm">
                  Loading games...
                </p>
              )}
              {(gameFilter === "all" || (selectedTeams.length > 0 && allFutureGames.length === 0)) && isLoadingAllGames && (
                <p className="text-gray-500 dark:text-gray-300 text-center py-8 text-sm">
                  Loading all games...
                </p>
              )}
              {filteredGames.length === 0 && !isLoadingData && !isLoadingAllGames && (gameFilter === "all" || selectedTeams.length > 0 || selectedConference) && (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-300 mb-2 text-sm">
                    No games found
                  </p>
                  <p className="text-xs text-gray-400">
                    {selectedTeams.length > 0 ? "Try a different team." : "Season may be complete."}
                  </p>
                </div>
              )}

              {/* Games Grouped by Date */}
              {Object.keys(gamesByDate).length > 0 && (
                <div className="space-y-3">
                  {Object.keys(gamesByDate)
                    .sort()
                    .map((date) => (
                      <div key={date}>
                        <div className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 px-1">
                          {date}
                        </div>

                        <div className="grid grid-cols-3 lg:grid-cols-4 gap-1">
                          {gamesByDate[date].map((game) => (
                            <GameTile
                              key={game.game_id}
                              game={game}
                              selectedTeam={gameSelections.get(game.game_id)}
                              isDark={isDark}
                              onPick={handleGameSelection}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Bottom Section: Buttons */}
            <div className="flex gap-3 border-t border-gray-200 pt-4">
              <button
                onClick={handleCalculateImpact}
                disabled={gameSelections.size === 0 || whatIfMutation.isPending}
                className="flex-1 px-3 py-2 text-white rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: TEAL_COLOR,
                }}
              >
                {whatIfMutation.isPending
                  ? "Calculating..."
                  : `Calculate (${gameSelections.size})`}
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-3 py-2 text-gray-700 bg-gray-300 rounded text-sm font-medium transition-colors hover:bg-gray-400"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Results Table */}
        <div className="lg:col-span-2">
          <ResultsCard
            selectedConference={selectedConference}
            resultsContainerRef={resultsContainerRef}
            isScreenshotMode={isScreenshotMode}
            isLoadingData={isLoadingData}
            // All Conferences takes its CFP rows from the all-teams list,
            // which can arrive after the rest; until then that section
            // keeps its skeleton rather than disappearing and coming back.
            isLoadingCFP={isLoadingData || (showAllCFP && isLoadingAllCFP)}
            currentTableData={currentTableData}
            whatIfTableData={whatIfTableData}
            hasWhatIf={hasWhatIf}
            currentCFPTableData={currentCFPTableData}
            whatIfCFPTableData={whatIfCFPTableData}
            showAllCFPTeams={showAllCFPTeams}
            onToggleAllCFPTeams={() => setShowAllCFPTeams(!showAllCFPTeams)}
            selectedGamesWithDetails={selectedGamesWithDetails}
            onOpenScreenshotModal={handleOpenScreenshotModal}
            titleCurrentData={titleCurrentData}
            titleWhatIfData={titleWhatIfData}
            seedRows={seedTableRows}
          />

          {/* Single-team focus: which upcoming games matter most */}
          {selectedConference && !isAllConferences && currentProjections.length > 0 && (
            <FootballGameImpactBoard
              conference={selectedConference}
              teams={currentProjections}
              className="mt-6"
            />
          )}
        </div>
      </div>

      {/* Screenshot Modal */}
      {isScreenshotModalOpen && (
        <ScreenshotModal
          isOpen={isScreenshotModalOpen}
          onClose={handleCloseScreenshotModal}
          options={[
            {
              id: "whatif-results",
              label: "What If Results",
              selector: "[data-component='whatif-results']",
            },
            ...(selectedConference !== "Independent" &&
            (WHATIF_FORMAT === "conference-title-games" ? titleCurrentData : currentTableData).length > 0
              ? [
                  {
                    id: "whatif-conf-champ-chart",
                    label: "Conference Championship Chart",
                    selector:
                      selectedGamesWithDetails.length > 0
                        ? [
                            "[data-component='whatif-conf-champ-chart']",
                            "[data-component='whatif-selected-games']",
                          ]
                        : "[data-component='whatif-conf-champ-chart']",
                  },
                ]
              : []),
            ...(seedTableRows.length > 0 && WHATIF_FORMAT === "conference-title-games"
              ? [
                  {
                    id: "whatif-seeding-chart",
                    label: "CFP Seeding Chart",
                    selector:
                      selectedGamesWithDetails.length > 0
                        ? [
                            "[data-component='whatif-seeding-chart']",
                            "[data-component='whatif-selected-games']",
                          ]
                        : "[data-component='whatif-seeding-chart']",
                  },
                ]
              : []),
            ...(hasWhatIf && seedTableRows.length > 0 && WHATIF_FORMAT === "conference-title-games"
              ? [
                  {
                    id: "whatif-seeding-current-chart",
                    label: "Current CFP Seeding Chart",
                    selector: "[data-component='whatif-seeding-current-chart']",
                  },
                ]
              : []),
            ...(currentCFPTableData.length > 0
              ? [
                  {
                    id: "whatif-cfp-chart",
                    label: "CFP Chart",
                    selector:
                      selectedGamesWithDetails.length > 0
                        ? [
                            "[data-component='whatif-cfp-chart']",
                            "[data-component='whatif-selected-games']",
                          ]
                        : "[data-component='whatif-cfp-chart']",
                  },
                ]
              : []),
          ]}
          teamLogoUrl={
            conferenceData?.data?.find(
              (conf) => conf.conference_name === selectedConference
            )?.logo_url
          }
        />
      )}

      {/* Error Display */}
      {whatIfMutation.isError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">
            {whatIfMutation.error?.message ||
              "An error occurred while calculating scenarios"}
          </p>
        </div>
      )}
    </div>
  );
}
