import { Suspense } from "react";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import FootballCfpSeedingContent from "./FootballCfpSeedingContent";

export const dynamic = "force-dynamic";

export const metadata = sportPageMetadata("football", "cfpseeding");

export default function FootballCfpSeedingPage() {
  return (
    <Suspense fallback={<PageLayoutWrapper title="CFP Seeding Ballot" hideTitle isLoading>{null}</PageLayoutWrapper>}>
      <FootballCfpSeedingContent />
    </Suspense>
  );
}
