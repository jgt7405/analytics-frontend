import { Suspense } from "react";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import ConferencePageLinks from "@/components/seo/ConferencePageLinks";
import { pageConference } from "@/lib/conference-pages";
import { conferenceAwareMetadata } from "@/app/metadata";
import { getNCAATourneyServer } from "@/lib/server-api";
import BasketballNCAATourneyContent from "./BasketballNCAATourneyContent";

export const dynamic = "force-dynamic";

// A ?conf= naming a conference with its own page (src/lib/conference-pages.ts)
// gets that conference's title, description and canonical; any other is the
// plain page.
export const generateMetadata = conferenceAwareMetadata("basketball", "ncaa-tourney");

export default async function BasketballNCAATourneyPage({
  searchParams,
}: {
  searchParams: Promise<{ conf?: string | string[] }>;
}) {
  // The server renders the conference the URL asks for when it has its own
  // page, so that page's HTML carries its own table; otherwise Big 12.
  const conference = pageConference("basketball", "ncaa-tourney", (await searchParams).conf);
  const initialConference = conference ?? "Big 12";
  const initialData = await getNCAATourneyServer(initialConference);
  return (
    <Suspense fallback={null}>
      <BeforeFooterProvider
        content={<ConferencePageLinks sport="basketball" slug="ncaa-tourney" conference={conference} />}
      >
        <BasketballNCAATourneyContent initialData={initialData} initialConference={initialConference} />
      </BeforeFooterProvider>
    </Suspense>
  );
}
