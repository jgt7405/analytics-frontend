// src/app/football/26-27bowlpickresults/page.tsx
"use client";

// The 2026-27 bowl picks results: /football/bowlpicks/ (last season's,
// kept as it is) with the picks people saved at /football/inputbowlpicks/
// and this season's finished postseason games.
import BowlPicksTable from "@/components/features/football/BowlPicksTable";
import BowlScoreboard from "@/components/features/football/BowlScoreboard";
import BowlTrashTalkBoard from "@/components/features/football/BowlTrashTalkBoard";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { BOWL_PICKS_INPUT_SEASON } from "@/config/bowl-picks-input";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const BowlPicksProjectionChart = dynamic(
  () => import("@/components/features/football/BowlPicksProjectionChart"),
  { ssr: false, loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded-lg" /> },
);

export default function BowlPickResultsPage() {
  const [isClient, setIsClient] = useState(false);

  // Ensure component only renders on client
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <LoadingSpinner />;
  }

  return (
    <PageLayoutWrapper title={`${BOWL_PICKS_INPUT_SEASON} Bowl Picks`} isLoading={false}>
      <ErrorBoundary>
        <div className="animate-fadeIn mb-8">
          <BowlTrashTalkBoard />
        </div>

        <div className="animate-fadeIn mb-8">
          <BowlScoreboard entries />
        </div>

        <div className="animate-fadeIn mb-8">
          <BowlPicksProjectionChart entries />
        </div>

        <div className="animate-fadeIn">
          <BowlPicksTable entries />
        </div>
      </ErrorBoundary>
    </PageLayoutWrapper>
  );
}
