import { Suspense } from "react";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import FootballCfpSeedingSurveyContent from "./FootballCfpSeedingSurveyContent";

export const metadata = sportPageMetadata("football", "cfpseedingsurvey");

export default function FootballCfpSeedingSurveyPage() {
  return (
    <Suspense fallback={<PageLayoutWrapper title="CFP Seeding Survey" hideTitle isLoading>{null}</PageLayoutWrapper>}>
      <FootballCfpSeedingSurveyContent />
    </Suspense>
  );
}
