"use client";

// Right-hand card: conference-title and CFP probability tables (current, or
// what-if after a calculation), the picked outcomes, notes, and the CSV and
// screenshot downloads. Layout follows WHATIF_FORMAT (data.ts):
// regular-season = play-in title game, then CFP; conference-title-games =
// CFP, then CFP seeding, then winning the conference title.

import FootballCFPProb from "@/components/features/football/FootballCFPProb";
import FootballConfChampProb from "@/components/features/football/FootballConfChampProb";
import { WhatIfTableSkeleton } from "@/components/ui/LoadingSkeleton";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";
import type { RefObject } from "react";
import type { TitleSeedRow } from "@/types/football";
import type { ReactNode } from "react";
import {
  ALL_CONFERENCES,
  CARD_CLASS,
  WHATIF_FORMAT,
  confChampRows,
  currentCFPRows,
  titleWinRows,
  whatIfCFPRows,
  type PickedOutcome,
} from "./data";
import SeedingTable from "./SeedingTable";
import SelectionSummary from "./SelectionSummary";

const SECTION_TITLE =
  "text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300";

interface ResultsCardProps {
  selectedConference: string;
  resultsContainerRef: RefObject<HTMLDivElement | null>;
  isScreenshotMode: boolean;
  isLoadingData: boolean;
  /** The CFP table's rows are still loading (isLoadingData, or the
   *  all-teams CFP list it is built from). Defaults to isLoadingData. */
  isLoadingCFP?: boolean;
  currentTableData: ReturnType<typeof confChampRows>;
  whatIfTableData: ReturnType<typeof confChampRows> | undefined;
  hasWhatIf: boolean;
  currentCFPTableData: ReturnType<typeof currentCFPRows>;
  whatIfCFPTableData: ReturnType<typeof whatIfCFPRows>;
  showAllCFPTeams: boolean;
  onToggleAllCFPTeams: () => void;
  selectedGamesWithDetails: PickedOutcome[];
  onOpenScreenshotModal: () => void;
  /** Title-game format: title-win rows and seeding rows. */
  titleCurrentData?: ReturnType<typeof titleWinRows>;
  titleWhatIfData?: ReturnType<typeof titleWinRows>;
  seedRows?: TitleSeedRow[];
}

export default function ResultsCard({
  selectedConference,
  resultsContainerRef,
  isScreenshotMode,
  isLoadingData,
  isLoadingCFP = isLoadingData,
  currentTableData,
  whatIfTableData,
  hasWhatIf,
  currentCFPTableData,
  whatIfCFPTableData,
  showAllCFPTeams,
  onToggleAllCFPTeams,
  selectedGamesWithDetails,
  onOpenScreenshotModal,
  titleCurrentData = [],
  titleWhatIfData,
  seedRows = [],
}: ResultsCardProps) {
  if (WHATIF_FORMAT === "conference-title-games") {
    const allConferences = selectedConference === ALL_CONFERENCES;
    // Teams seeded only under the picks would be blank rows in the current table.
    const currentSeedRows = seedRows.filter((r) => r.seeds_current.some((p) => p > 0));
    const section = (
      title: string,
      body: ReactNode,
      right?: ReactNode,
      skeletonRows = 8,
      loading = isLoadingData,
    ) => (
      <div className="mt-6 first:mt-0">
        <div className="flex items-center justify-between mb-4 gap-3">
          <h2 className={SECTION_TITLE}>{title}</h2>
          {right}
        </div>
        {loading ? <WhatIfTableSkeleton rows={skeletonRows} /> : body}
      </div>
    );
    return (
      <div className={cn(CARD_CLASS, "p-6 flex flex-col h-fit")}>
        <div
          ref={resultsContainerRef}
          className="flex-1"
          data-component="whatif-results"
          data-screenshot={isScreenshotMode ? "true" : "false"}
        >
          {/* While loading, each section shows its heading and a skeleton
              before its rows exist, so the card has about its final height
              from the first render instead of growing twice (layout shift). */}
          {(currentCFPTableData.length > 0 || isLoadingCFP) &&
            section(
              "What If Results to Make CFP",
              <div data-component="whatif-cfp-chart">
                <FootballCFPProb
                  currentData={currentCFPTableData}
                  whatIfData={whatIfCFPTableData}
                  hasWhatIf={hasWhatIf}
                  hasCalculated={hasWhatIf}
                  isScreenshotMode={isScreenshotMode}
                />
              </div>,
              allConferences ? undefined : (
                <button
                  onClick={onToggleAllCFPTeams}
                  className="px-3 py-2 border rounded transition-colors text-sm bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  {showAllCFPTeams ? "Show Conference Teams Only" : "Show All Teams"}
                </button>
              ),
              // About the 12-team table's height (skeleton rows are taller).
              10,
              isLoadingCFP,
            )}

          {(seedRows.length > 0 || isLoadingData) &&
            section(
              "What If Results - CFP Seeding",
              <div data-component="whatif-seeding-chart">
                <SeedingTable rows={seedRows} hasCalculated={hasWhatIf} isScreenshotMode={isScreenshotMode} />
              </div>,
            )}

          {/* After a calculation, the seeding as it stands now, for
              comparison with the what-if table above. */}
          {hasWhatIf && currentSeedRows.length > 0 &&
            section(
              "Current CFP Seeding",
              <div data-component="whatif-seeding-current-chart">
                <SeedingTable rows={currentSeedRows} hasCalculated={false} isScreenshotMode={isScreenshotMode} />
              </div>,
            )}

          {titleCurrentData.length > 0 &&
            section(
              "What If Results to Win Conference Championship",
              <div data-component="whatif-conf-champ-chart">
                <FootballConfChampProb
                  currentData={titleCurrentData}
                  whatIfData={titleWhatIfData}
                  hasWhatIf={hasWhatIf}
                  hasCalculated={hasWhatIf}
                  isScreenshotMode={isScreenshotMode}
                />
              </div>,
            )}

          {selectedGamesWithDetails.length > 0 && (
            <SelectionSummary outcomes={selectedGamesWithDetails} />
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
          <p className="text-xs text-gray-600 dark:text-gray-300 mb-4">
            Make CFP and seeding: share of 1,000 simulated seasons in which the
            team makes the 12-team field and at each seed. Win Conference
            Championship: share of seasons in which the team wins its title
            game. For selected games, assumes 100% probability for outcome
            selected.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onOpenScreenshotModal}
            disabled={!hasWhatIf && !currentCFPTableData.length}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded text-sm font-medium transition-colors flex items-center gap-2"
            title="Download screenshot of results"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(CARD_CLASS, "p-6 flex flex-col h-fit")}>
      {selectedConference !== "Independent" && (
        <div className="mb-4">
          <h2 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300 mb-2">
            What If Results to Play in Conference Championship
          </h2>
        </div>
      )}

      <div
        ref={resultsContainerRef}
        className="flex-1"
        data-component="whatif-results"
        data-screenshot={isScreenshotMode ? "true" : "false"}
      >
        {selectedConference === "Independent" ? null : !selectedConference ? (
          <p className="text-gray-500 dark:text-gray-300 text-center py-12">
            Select a conference to view results
          </p>
        ) : isLoadingData ? (
          <WhatIfTableSkeleton rows={8} />
        ) : currentTableData.length === 0 ? (
          <WhatIfTableSkeleton rows={8} />
        ) : (
          <div data-component="whatif-conf-champ-chart">
            <FootballConfChampProb
              currentData={currentTableData}
              whatIfData={whatIfTableData}
              hasWhatIf={hasWhatIf}
              hasCalculated={hasWhatIf}
              isScreenshotMode={isScreenshotMode}
            />
          </div>
        )}

        {/* CFP Probability Table */}
        {currentCFPTableData.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
                What If Results to Make CFP
              </h3>
              <button
                onClick={onToggleAllCFPTeams}
                className="px-3 py-2 border rounded transition-colors text-sm bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                {showAllCFPTeams ? "Show Conference Teams Only" : "Show All Teams"}
              </button>
            </div>
            {isLoadingData ? (
              <WhatIfTableSkeleton rows={10} />
            ) : (
              <div data-component="whatif-cfp-chart">
                <FootballCFPProb
                  currentData={currentCFPTableData}
                  whatIfData={whatIfCFPTableData}
                  hasWhatIf={hasWhatIf}
                  hasCalculated={hasWhatIf}
                  isScreenshotMode={isScreenshotMode}
                />
              </div>
            )}
          </div>
        )}

        {/* Game Selection Summary */}
        {selectedGamesWithDetails.length > 0 && (
          <SelectionSummary outcomes={selectedGamesWithDetails} />
        )}
      </div>

      {/* Explainer text below results */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-600 dark:text-gray-300 mb-4">
          Probability that teams will finish season as top 2 rating after
          applying tiebreak scenarios. For selected games, assumes 100%
          probability for outcome selected.
        </p>
      </div>

      {/* Download Button */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end gap-3">
        {/* Screenshot Download Button */}
        <button
          onClick={onOpenScreenshotModal}
          disabled={!hasWhatIf && !currentTableData.length}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded text-sm font-medium transition-colors flex items-center gap-2"
          title="Download screenshot of results"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
      </div>
    </div>
  );
}
