import { Suspense } from "react";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import ConferencePageLinks from "@/components/seo/ConferencePageLinks";
import { pageConference } from "@/lib/conference-pages";
import { conferenceAwareMetadata } from "@/app/metadata";
import { getFootballStandingsServer } from "@/lib/server-api";
import { ResponsiveProvider } from "@/components/providers/ResponsiveProvider";
import { detectMobileFromHeaders } from "@/lib/server-device";
import FootballStandingsContent from "./FootballStandingsContent";

// See note in basketball/wins/page.tsx: dynamic render so useSearchParams resolves
// server-side and the canonical URL ships real standings content.
export const dynamic = "force-dynamic";

// A ?conf= naming a conference with its own page (src/lib/conference-pages.ts)
// gets that conference's title, description and canonical; any other is the
// plain page.
export const generateMetadata = conferenceAwareMetadata("football", "standings");

export default async function FootballStandingsPage({
  searchParams,
}: {
  searchParams: Promise<{ conf?: string | string[] }>;
}) {
  // The server renders the conference the URL asks for when it has its own
  // page, so that page's HTML carries its own table; otherwise Big 12.
  const conference = pageConference("football", "standings", (await searchParams).conf);
  const initialConference = conference ?? "Big 12";
  const initialData = await getFootballStandingsServer(initialConference);
  const initialIsMobile = await detectMobileFromHeaders();
  return (
    <ResponsiveProvider initialIsMobile={initialIsMobile}>
      <Suspense fallback={null}>
        <BeforeFooterProvider
          content={<ConferencePageLinks sport="football" slug="standings" conference={conference} />}
        >
          <FootballStandingsContent initialData={initialData} initialConference={initialConference} />
        </BeforeFooterProvider>
      </Suspense>
    </ResponsiveProvider>
  );
}
