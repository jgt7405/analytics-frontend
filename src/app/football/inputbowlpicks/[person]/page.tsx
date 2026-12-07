import { notFound } from "next/navigation";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import BowlPicksInputSheet from "@/components/features/football/BowlPicksInputSheet";
import { BOWL_PICKS_PARTICIPANTS, isBowlPicksParticipant, probabilitySourceTeams } from "@/config/bowl-picks-input";
import { getBowlWinProbabilitiesServer } from "@/lib/server-api";

// One page per person in BOWL_PICKS_PARTICIPANTS; any other name 404s.
export const dynamicParams = false;

export const generateStaticParams = () => BOWL_PICKS_PARTICIPANTS.map((person) => ({ person }));

export const metadata = sportPageMetadata("football", "inputbowlpicks");

export default async function InputBowlPicksPersonPage({ params }: { params: Promise<{ person: string }> }) {
  const { person } = await params;
  const name = decodeURIComponent(person);
  if (!isBowlPicksParticipant(name)) notFound();
  // JThom win %, from each team's postseason schedule (cached on the server).
  const probabilities = await getBowlWinProbabilitiesServer(probabilitySourceTeams());
  return (
    <PageLayoutWrapper title={`${name}'s Bowl Picks`} hideTitle isLoading={false}>
      <BowlPicksInputSheet person={name} probabilities={probabilities} />
    </PageLayoutWrapper>
  );
}
