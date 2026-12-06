import { Suspense } from "react";
import type { Metadata } from "next";
import { shareOpenGraph, shareTwitter, sportPageMetadata } from "@/app/metadata";
import { BeforeFooterProvider } from "@/components/layout/BeforeFooter";
import CfpOddsSummary from "@/components/seo/CfpOddsSummary";
import { getFootballCFPServer } from "@/lib/server-api";
import FootballCFPContent from "./FootballCFPContent";
import JsonLd, { ORGANIZATION, footballBreadcrumb } from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

// Title, description and canonical from src/config/sports.ts; this page adds
// keywords and its own social-card copy.
export const metadata: Metadata = {
  ...sportPageMetadata("football", "cfp"),
  keywords: [
    "CFP odds",
    "CFP probabilities",
    "College Football Playoff odds",
    "CFP bracket",
    "CFP bracket odds",
    "national championship odds",
    "playoff seeding",
    "football analytics",
  ],
  openGraph: shareOpenGraph({
    title: "CFP Odds: Bracket and National Title Chances",
    description:
      "College Football Playoff bracket and national championship odds for every team, round by round, updated daily",
    url: "/football/cfp/",
  }),
  twitter: shareTwitter({
    title: "CFP Bracket Odds by Round",
    description: "Every team's College Football Playoff and national championship chances, updated daily",
  }),
};

function structuredData() {
  return [
    footballBreadcrumb("CFP Projections", "/football/cfp/"),
    {
      "@context": "https://schema.org",
      "@type": "AnalysisNewsArticle",
      headline: "College Football Playoff Bracket and National Championship Odds",
      description:
        "Every team's chances to make the College Football Playoff, reach each round and win the national championship, updated daily from 1,000 simulations.",
      dateModified: new Date().toISOString().split("T")[0],
      author: ORGANIZATION,
      // A Thing, not an Event: Google's Event rich result requires startDate
      // and location, which a projections page doesn't have.
      about: {
        "@type": "Thing",
        name: "College Football Playoff",
        description: "College Football Playoff bracket and seeding projections",
      },
    },
  ];
}

export default async function FootballCFPPage() {
  // The table opens on Big 12; every team's odds feed the text summary above
  // the footer (src/components/seo/CfpOddsSummary.tsx).
  const [initialData, allTeams] = await Promise.all([
    getFootballCFPServer("Big 12"),
    getFootballCFPServer("All Teams"),
  ]);
  return (
    <>
      <JsonLd data={structuredData()} />
      <Suspense fallback={null}>
        <BeforeFooterProvider content={<CfpOddsSummary data={allTeams} />}>
          <FootballCFPContent initialData={initialData} />
        </BeforeFooterProvider>
      </Suspense>
    </>
  );
}
