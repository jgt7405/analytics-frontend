import { Suspense } from "react";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import ConferencePageLinks from "@/components/seo/ConferencePageLinks";
import { pageConference } from "@/lib/conference-pages";
import { conferenceAwareMetadata } from "@/app/metadata";
import { ResponsiveProvider } from "@/components/providers/ResponsiveProvider";
import { getStandingsServer } from "@/lib/server-api";
import { detectMobileFromHeaders } from "@/lib/server-device";
import BasketballStandingsContent from "./BasketballStandingsContent";

// See note in basketball/wins/page.tsx: dynamic render so useSearchParams resolves
// server-side and the canonical URL ships real standings content.
export const dynamic = "force-dynamic";

// A ?conf= naming a conference with its own page (src/lib/conference-pages.ts)
// gets that conference's title, description and canonical; any other is the
// plain page.
export const generateMetadata = conferenceAwareMetadata("basketball", "standings");

// The device is read from the User-Agent so phones get the mobile layout in
// the first paint: without it the action buttons rendered side by side (32px)
// and stacked (72px) after hydration, moving everything below them.
export default async function BasketballStandingsPage({
  searchParams,
}: {
  searchParams: Promise<{ conf?: string | string[] }>;
}) {
  // The server renders the conference the URL asks for when it has its own
  // page, so that page's HTML carries its own table; otherwise Big 12.
  const conference = pageConference("basketball", "standings", (await searchParams).conf);
  const initialConference = conference ?? "Big 12";
  const [initialData, initialIsMobile] = await Promise.all([
    getStandingsServer(initialConference),
    detectMobileFromHeaders(),
  ]);
  return (
    <ResponsiveProvider initialIsMobile={initialIsMobile}>
      <Suspense fallback={null}>
        <BeforeFooterProvider
          content={<ConferencePageLinks sport="basketball" slug="standings" conference={conference} />}
        >
          <BasketballStandingsContent initialData={initialData} initialConference={initialConference} />
        </BeforeFooterProvider>
      </Suspense>
    </ResponsiveProvider>
  );
}
