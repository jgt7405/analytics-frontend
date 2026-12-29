import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ConferenceSnapshotArticle from "@/components/features/datadesk/ConferenceSnapshotArticle";
import { shareOpenGraph, shareTwitter } from "@/app/metadata";
import Footer from "@/components/layout/Footer";
import JsonLd, { ORGANIZATION, SITE_URL } from "@/components/seo/JsonLd";
import {
  CONFERENCE_SNAPSHOTS,
  DATADESK_PATH,
  conferenceHubPath,
  conferenceSnapshotPath,
  findConferenceSnapshot,
} from "@/content/datadesk/conference-snapshots";
import { datadeskFallbackPath } from "@/content/datadesk/redirects";
import { snapshotLeadFigure, snapshotSearchDescription, snapshotSearchTitle, snapshotSubject } from "@/content/datadesk/seo";
import type { ConferenceSnapshot } from "@/content/datadesk/types";

// Snapshots are fixed once published: every page is built ahead of time. Any
// other conference or date redirects (307) to that conference's newest
// article, or to /datadesk/ when it has none.

interface Params {
  conference: string;
  date: string;
}

export function generateStaticParams(): Params[] {
  return CONFERENCE_SNAPSHOTS.filter((s) => s.sport === "basketball").map(
    (s) => ({
      conference: s.conferenceSlug,
      date: s.date,
    }),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { conference, date } = await params;
  const snapshot = findConferenceSnapshot("basketball", conference, date);
  if (!snapshot) return {};
  const path = conferenceSnapshotPath(snapshot);
  const description = snapshotSearchDescription(snapshot);
  const figure = snapshotLeadFigure(snapshot);
  // Shared links show the headline; search results show the search title.
  const share = { title: snapshot.title, description };
  return {
    // No "| JThom Analytics": Google shows the site name on its own line, and
    // the title fits without it.
    title: { absolute: snapshotSearchTitle(snapshot) },
    description,
    alternates: { canonical: path },
    ...(snapshot.draft ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      ...shareOpenGraph({ ...share, url: path }),
      type: "article",
      publishedTime: snapshot.date,
      ...(figure
        ? { images: [{ url: figure.src, width: figure.width, height: figure.height, alt: figure.alt }] }
        : {}),
    },
    twitter: {
      ...shareTwitter(share),
      ...(figure ? { images: [figure.src] } : {}),
    },
  };
}

function structuredData(snapshot: ConferenceSnapshot) {
  const url = `${SITE_URL}${conferenceSnapshotPath(snapshot)}`;
  const image = snapshotLeadFigure(snapshot)?.src;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "DataDesk", item: `${SITE_URL}${DATADESK_PATH}` },
        { "@type": "ListItem", position: 3, name: snapshotSubject(snapshot), item: `${SITE_URL}${conferenceHubPath(snapshot)}` },
        { "@type": "ListItem", position: 4, name: snapshot.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      // The type Google documents; AnalysisNewsArticle is a subtype it doesn't list.
      "@type": "NewsArticle",
      headline: snapshot.title,
      description: snapshot.description,
      url,
      mainEntityOfPage: url,
      datePublished: snapshot.date,
      ...(image ? { image: [`${SITE_URL}${image}`] } : {}),
      author: { ...ORGANIZATION, url: `${SITE_URL}/` },
      publisher: { ...ORGANIZATION, url: `${SITE_URL}/`, logo: `${SITE_URL}/images/apple-touch-icon.png` },
      about: { "@type": "Thing", name: snapshotSubject(snapshot) },
    },
  ];
}

export default async function BasketballConferenceSnapshotPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { conference, date } = await params;
  const snapshot = findConferenceSnapshot("basketball", conference, date);
  if (!snapshot) redirect(datadeskFallbackPath("basketball", conference));
  return (
    <>
      {!snapshot.draft && <JsonLd data={structuredData(snapshot)} />}
      <ConferenceSnapshotArticle snapshot={snapshot} />
      {/* The site's bottom menu (Methodology, Contact, Social Media, DataDesk). */}
      <Footer />
    </>
  );
}
