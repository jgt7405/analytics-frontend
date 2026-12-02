import { sportPageMetadata } from "@/app/metadata";
import CfpSeedingStatsDashboard from "@/components/features/football/cfp-seeding-stats";

export const metadata = sportPageMetadata("football", "cfpseedstats");

export default function FootballCfpSeedStatsPage() {
  return <CfpSeedingStatsDashboard />;
}
