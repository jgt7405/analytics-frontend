import { Suspense } from "react";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import ConferencePageLinks from "@/components/seo/ConferencePageLinks";
import { pageConference } from "@/lib/conference-pages";
import { conferenceAwareMetadata } from "@/app/metadata";
import { getFootballStandingsServer } from "@/lib/server-api";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import {
  BasketballTableSkeleton,
  BoxWhiskerChartSkeleton,
} from "@/components/ui/LoadingSkeleton";
import { ResponsiveProvider } from "@/components/providers/ResponsiveProvider";
import { detectMobileFromHeaders } from "@/lib/server-device";
import FootballWinsContent from "./FootballWinsContent";

// See note in basketball/wins/page.tsx: dynamic render so useSearchParams resolves
// server-side and the canonical URL ships real table content.
export const dynamic = "force-dynamic";

// A ?conf= naming a conference with its own page (src/lib/conference-pages.ts)
// gets that conference's title, description and canonical; any other is the
// plain page.
export const generateMetadata = conferenceAwareMetadata("football", "wins");

function WinsPageSkeleton() {
  return (
    <PageLayoutWrapper
      title="Projected Conference Wins"
      isLoading={true}
    >
      <div className="-mt-2 md:-mt-6 space-y-6">
        <BoxWhiskerChartSkeleton />
        <BasketballTableSkeleton />
        <BoxWhiskerChartSkeleton />
        <BasketballTableSkeleton />
      </div>
    </PageLayoutWrapper>
  );
}

export default async function FootballWinsPage({
  searchParams,
}: {
  searchParams: Promise<{ conf?: string | string[] }>;
}) {
  // The server renders the conference the URL asks for when it has its own
  // page, so that page's HTML carries its own table; otherwise Big 12.
  const conference = pageConference("football", "wins", (await searchParams).conf);
  const initialConference = conference ?? "Big 12";
  const [initialData, initialIsMobile] = await Promise.all([
    getFootballStandingsServer(initialConference),
    detectMobileFromHeaders(),
  ]);
  return (
    <ResponsiveProvider initialIsMobile={initialIsMobile}>
      <Suspense fallback={<WinsPageSkeleton />}>
        <BeforeFooterProvider
          content={<ConferencePageLinks sport="football" slug="wins" conference={conference} />}
        >
          <FootballWinsContent initialData={initialData} initialConference={initialConference} />
        </BeforeFooterProvider>
      </Suspense>
    </ResponsiveProvider>
  );
}
