import { safeDecodeURIComponent } from "@/lib/safe-decode";
import { notFound, permanentRedirect } from "next/navigation";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import BowlPicksInputSheet from "@/components/features/football/BowlPicksInputSheet";
import { BOWL_PICKS_PARTICIPANTS, findBowlPicksParticipant } from "@/config/bowl-picks-input";
import { getBowlWinProbabilitiesServer } from "@/lib/server-api";

// One page per person in BOWL_PICKS_PARTICIPANTS, built ahead of time. A
// name in another letter case (/jeff/, typed or shared that way: 404s in the
// Dec 7 error report) is rendered on request and sent to the listed spelling;
// any other name 404s. A redirect in next.config can't do this: its matching
// ignores case, so /Jeff/ would redirect to itself.

export const generateStaticParams = () => BOWL_PICKS_PARTICIPANTS.map((person) => ({ person }));

export const metadata = sportPageMetadata("football", "inputbowlpicks");

export default async function InputBowlPicksPersonPage({ params }: { params: Promise<{ person: string }> }) {
  const { person } = await params;
  const requested = safeDecodeURIComponent(person);
  const name = findBowlPicksParticipant(requested);
  if (!name) notFound();
  if (name !== requested) permanentRedirect(`/football/inputbowlpicks/${name}/`);
  // JThom win %, from each team's postseason schedule (cached on the server).
  const probabilities = await getBowlWinProbabilitiesServer();
  return (
    <PageLayoutWrapper title={`${name}'s Bowl Picks`} hideTitle isLoading={false}>
      <BowlPicksInputSheet person={name} probabilities={probabilities} />
    </PageLayoutWrapper>
  );
}
