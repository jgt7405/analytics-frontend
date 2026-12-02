import { Suspense } from "react";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import FootballCfpSeedingContent from "../cfpseeding/FootballCfpSeedingContent";

// The CFP seeding ballot with the Simple (logos only) view; same ballot and
// backend as /football/cfpseeding.
export const dynamic = "force-dynamic";

export const metadata = sportPageMetadata("football", "cfpseedingtest");

export default function FootballCfpSeedingTestPage() {
  return (
    <Suspense fallback={<PageLayoutWrapper title="CFP Seeding Ballot" hideTitle isLoading>{null}</PageLayoutWrapper>}>
      <FootballCfpSeedingContent testPage />
    </Suspense>
  );
}
