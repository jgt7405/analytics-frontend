import { sportPageMetadata } from "@/app/metadata";
import { getFootballCfpSeedingServer } from "@/lib/server-api";
import FootballCfpSeedingContent from "./FootballCfpSeedingContent";

export const dynamic = "force-dynamic";

export const metadata = sportPageMetadata("football", "cfpseeding");

export default async function FootballCfpSeedingPage() {
  const initialData = await getFootballCfpSeedingServer();
  return <FootballCfpSeedingContent initialData={initialData} />;
}
