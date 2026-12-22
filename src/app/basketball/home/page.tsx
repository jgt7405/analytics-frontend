import { Suspense } from "react";
import { sportPageMetadata } from "@/app/metadata";
import { ResponsiveProvider } from "@/components/providers/ResponsiveProvider";
import { getNCAAProjectionsServer } from "@/lib/server-api";
import { detectMobileFromHeaders } from "@/lib/server-device";
import type { NCAAProjectionsResponse } from "@/hooks/useNCAAProjections";
import DataDeskLinks from "@/components/seo/DataDeskLinks";
import JsonLd, { ORGANIZATION, SITE_URL, basketballBreadcrumb } from "@/components/seo/JsonLd";
import BasketballHomeContent from "./BasketballHomeContent";
import ProjectedFieldSummary, { projectionDate } from "./ProjectedFieldSummary";

export const dynamic = "force-dynamic";

export const metadata = sportPageMetadata("basketball", "home");

function structuredData(data?: NCAAProjectionsResponse | null) {
  const updated = projectionDate(data?.last_updated);
  return [
    basketballBreadcrumb("NCAA Tournament Projections", "/basketball/home/"),
    {
      "@context": "https://schema.org",
      "@type": "AnalysisNewsArticle",
      headline: "NCAA Tournament Projections & Bracketology: Projected Field and Seed Lines",
      url: `${SITE_URL}/basketball/home/`,
      ...(updated ? { dateModified: updated.iso } : {}),
      author: ORGANIZATION,
      about: { "@type": "Thing", name: "NCAA Division I men's basketball tournament" },
    },
  ];
}

// The device is read from the User-Agent so phones get the mobile layout in
// the HTML (compact buttons, stacked action buttons), not the desktop one
// switching after hydration. Football home does the same.
export default async function BasketballHomePage() {
  const [initialData, initialIsMobile] = await Promise.all([
    getNCAAProjectionsServer(),
    detectMobileFromHeaders(),
  ]);
  return (
    <ResponsiveProvider initialIsMobile={initialIsMobile}>
      <JsonLd data={structuredData(initialData)} />
      {/* The summary renders inside the content (above the footer), so it
          can't paint above the table and then get pushed down. */}
      <Suspense fallback={null}>
        <BasketballHomeContent initialData={initialData}>
          {initialData && <ProjectedFieldSummary data={initialData} />}
          <DataDeskLinks />
        </BasketballHomeContent>
      </Suspense>
    </ResponsiveProvider>
  );
}
