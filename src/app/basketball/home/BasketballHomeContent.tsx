"use client";

import TableActionButtons from "@/components/common/TableActionButtons";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import {
  useNCAAProjections,
  type NCAAProjectionsMode,
  type NCAAProjectionsResponse,
} from "@/hooks/useNCAAProjections";
import { useResponsive } from "@/hooks/useResponsive";
import dynamic from "next/dynamic";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { logger } from "@/lib/logger";
import ProjectedFieldSummary from "./ProjectedFieldSummary";

const NCAABracketTable = dynamic(
  () => import("@/components/features/basketball/NCAABracketTable"),
  {
    loading: () => (
      <div className="min-h-[600px] bg-gray-50 animate-pulse rounded-lg" />
    ),
  }
);

const MultiBidLeagues = dynamic(
  () => import("@/components/features/basketball/MultiBidLeagues"),
  {
    loading: () => (
      <div className="min-h-[300px] bg-gray-50 animate-pulse rounded-lg" />
    ),
  }
);

export default function BasketballHomeContent({
  initialData,
  children,
}: {
  initialData?: NCAAProjectionsResponse;
  /** Server-rendered text shown below the tables, above the footer. */
  children?: ReactNode;
}) {
  const { isMobile } = useResponsive();
  const ncaaTableRef = useRef<HTMLDivElement>(null);
  const multiBidRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<NCAAProjectionsMode>("season");
  const [showAllTeams, setShowAllTeams] = useState(false);
  // The season projection drives the header date; the tables fetch the
  // selected mode themselves.
  const { data, loading } = useNCAAProjections(undefined, initialData);
  // The selected mode's data, for the summary below the tables: the same
  // query the bracket table runs, so no extra request.
  const { data: modeData } = useNCAAProjections(undefined, initialData, mode);
  const isCurrent = mode === "current";

  // Format the last updated timestamp
  const lastUpdated = useMemo(() => {
    if (data?.last_updated) {
      try {
        const date = new Date(data.last_updated);
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      } catch (error) {
        logger.error("Error formatting date:", error);
      }
    }

    // Fallback to current date
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const year = now.getFullYear();
    return `${month}/${day}/${year}`;
  }, [data?.last_updated]);

  // Segmented control switching the bracket between the simulated season
  // projection (default) and a snapshot built from current TWV/rating -
  // mirrors football/home.
  const sizeClasses = isMobile
    ? "text-xs px-1.5 py-1.5 whitespace-nowrap"
    : "text-sm px-4 py-2";
  const modeToggle = (
    <div className={`flex items-center ${isMobile ? "gap-1.5" : "gap-2"}`}>
      {(
        [
          ["season", "Season Projection"],
          ["current", "Current Snapshot"],
        ] as [NCAAProjectionsMode, string][]
      ).map(([value, label]) => (
        <button
          key={value}
          onClick={() => setMode(value)}
          className={`${sizeClasses} border rounded transition-colors ${
            mode === value
              ? "bg-[rgb(0,151,178)] text-white border-[rgb(0,151,178)]"
              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
          }`}
        >
          {label}
        </button>
      ))}
      <button
        onClick={() => setShowAllTeams(!showAllTeams)}
        className={`${sizeClasses} border rounded transition-colors bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100`}
      >
        {showAllTeams ? "Show Field Only" : "Show All Teams"}
      </button>
    </div>
  );

  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper
        title={
          isCurrent
            ? "NCAA Tournament — Current Snapshot"
            : "NCAA Tournament Projections & Bracketology"
        }
        isLoading={loading}
        rightElement={`Updated: ${lastUpdated}`}
      >
        <div className="-mt-2 md:-mt-6">
          {/* NCAA Bracket Table Section */}
          <ErrorBoundary level="component">
            <div className="mb-8">
              <div className="mb-3">{modeToggle}</div>
              <div className="ncaa-bracket-table min-h-[600px]" ref={ncaaTableRef}>
                <NCAABracketTable mode={mode} showAll={showAllTeams} />
              </div>

              <div className="mt-6">
                <div className="flex flex-row items-start gap-4">
                  <div className="ncaa-bracket-explainer flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                    <div style={{ lineHeight: "1.3" }}>
                      <div>
                        {isCurrent
                          ? "Current snapshot based on teams' results and ratings to date. Auto bids go to the projected conference champions."
                          : "NCAA tournament projections based on 1,000 season simulations using composite ratings."}
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        <strong>How the field is set:</strong> The 44 at-large
                        teams with the highest TWV 50 make the field, joining
                        the 32 automatic bids. Teams are then seeded by a blend
                        of 65% TWV and 35% rating. Seeds 1–4 use TWV 30. From
                        there, every team down to the last at-large team uses
                        TWV 50, and the remaining automatic bids use TWV 200.
                        This method provided the closest match to the actual
                        field and seeds over the past 2 seasons, with the TWV 50
                        group widened to take in every at-large team in the
                        76-team field.
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        {isCurrent
                          ? "TWV counts completed games only; Rtg is today's composite rating."
                          : "Proj Rtg blends today's rating with how the team projects to play the rest of the season, weighted by games remaining."}
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        Blend 30 / 50 / 200 = 65% that TWV + 35% rating, scaled
                        so the top team is 100 and the bottom is 0. Each seed
                        tier is ordered on its own blend; play-in pairs share a
                        slot, so a pair can sit just out of blend order.
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        <span
                          style={{
                            display: "inline-block",
                            width: "12px",
                            height: "12px",
                            backgroundColor: "rgb(0 151 178 / 0.13)",
                            border: "1px solid rgb(0 151 178 / 0.5)",
                            borderRadius: "2px",
                            marginRight: "6px",
                            verticalAlign: "middle",
                          }}
                        ></span>
                        <span>
                          TWV and blend used to seed the team (TWV 50 for
                          teams outside the field)
                        </span>
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        Featured in{" "}
                        <a
                          href="https://bracketproject.blogspot.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#3b82f6",
                            textDecoration: "underline",
                          }}
                        >
                          Bracket Matrix Blog
                        </a>
                        . Bracket Matrix site{" "}
                        <a
                          href="http://bracketmatrix.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#3b82f6",
                            textDecoration: "underline",
                          }}
                        >
                          here
                        </a>
                        .
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        <span
                          style={{
                            display: "inline-block",
                            width: "12px",
                            height: "12px",
                            backgroundColor: "#dcfce7",
                            border: "1px solid #16a34a",
                            borderRadius: "2px",
                            marginRight: "6px",
                            verticalAlign: "middle",
                          }}
                        ></span>
                        <span>Team secured auto bid</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex-shrink-0 ${isMobile ? "w-1/3" : "w-auto mr-2"}`}
                  >
                    <TableActionButtons
                      contentSelector=".ncaa-bracket-table"
                      explainerSelector=".ncaa-bracket-explainer"
                      pageName="ncaa-tournament"
                      pageTitle={
                        isCurrent
                          ? "NCAA Tournament — Current Snapshot"
                          : "NCAA Tournament Projections"
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </ErrorBoundary>

          {/* Multi-Bid Conferences Section */}
          <ErrorBoundary level="component">
            <div className="mb-8">
              <div className="multibid-leagues-table min-h-[300px]" ref={multiBidRef}>
                <MultiBidLeagues mode={mode} />
              </div>

              <div className="mt-6">
                <div className="flex flex-row items-start gap-4">
                  <div className="multibid-leagues-explainer flex-1 text-xs text-gray-600 dark:text-gray-300 max-w-none pr-4">
                    <div style={{ lineHeight: "1.3" }}>
                      <div>
                        Conferences with multiple teams projected to be in the
                        NCAA Tournament or with bubble teams in first four
                        out/next four out.
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex-shrink-0 ${isMobile ? "w-1/3" : "w-auto mr-2"}`}
                  >
                    <TableActionButtons
                      contentSelector=".multibid-leagues-table"
                      explainerSelector=".multibid-leagues-explainer"
                      pageName="multi-bid-conferences"
                      pageTitle="Potential Multi-Bid Conferences"
                    />
                  </div>
                </div>
              </div>
            </div>
          </ErrorBoundary>
        </div>
        {/* The server-rendered summary is the season projection; the Current
            Snapshot gets the same summary built from its own field. */}
        {isCurrent
          ? modeData?.mode === "current" && <ProjectedFieldSummary data={modeData} snapshot />
          : children}
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}
