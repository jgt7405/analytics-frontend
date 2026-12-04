import { Suspense } from "react";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import ConferencePageLinks from "@/components/seo/ConferencePageLinks";
import { pageConference } from "@/lib/conference-pages";
import { conferenceAwareMetadata } from "@/app/metadata";
import { getSeedServer } from "@/lib/server-api";
import BasketballSeedContent from "./BasketballSeedContent";

// Dynamic render so useSearchParams resolves server-side and the canonical URL
// ships real content (see basketball/wins/page.tsx).
export const dynamic = "force-dynamic";

// A ?conf= naming a conference with its own page (src/lib/conference-pages.ts)
// gets that conference's title, description and canonical; any other is the
// plain page.
export const generateMetadata = conferenceAwareMetadata("basketball", "seed");

export default async function BasketballSeedPage({
  searchParams,
}: {
  searchParams: Promise<{ conf?: string | string[] }>;
}) {
  // The server renders the conference the URL asks for when it has its own
  // page, so that page's HTML carries its own table; otherwise Big 12.
  const conference = pageConference("basketball", "seed", (await searchParams).conf);
  const initialConference = conference ?? "Big 12";
  const initialData = await getSeedServer(initialConference);
  return (
    <Suspense fallback={null}>
      <BeforeFooterProvider
        content={<ConferencePageLinks sport="basketball" slug="seed" conference={conference} />}
      >
        <BasketballSeedContent initialData={initialData} initialConference={initialConference} />
      </BeforeFooterProvider>
    </Suspense>
  );
}
