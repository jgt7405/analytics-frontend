import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ConferenceSnapshotArticle from "@/components/features/datadesk/ConferenceSnapshotArticle";
import Footer from "@/components/layout/Footer";
import JsonLd, { ORGANIZATION, SITE_URL } from "@/components/seo/JsonLd";
import {
  CONFERENCE_SNAPSHOTS,
  DATADESK_PATH,
  conferenceSnapshotPath,
  findConferenceSnapshot,
} from "@/content/datadesk/conference-snapshots";
import { datadeskFallbackPath } from "@/content/datadesk/redirects";
import { formatSnapshotDate } from "@/components/features/datadesk/format";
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
  const title = `${snapshot.title}: ${formatSnapshotDate(snapshot.date)}`;
  const image = snapshot.sections[0]?.figures[0]?.src;
  return {
    title,
    description: snapshot.description,
    alternates: { canonical: path },
    ...(snapshot.draft ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "article",
      title,
      description: snapshot.description,
      url: path,
      publishedTime: snapshot.date,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: snapshot.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function structuredData(snapshot: ConferenceSnapshot) {
  const url = `${SITE_URL}${conferenceSnapshotPath(snapshot)}`;
  const image = snapshot.sections[0]?.figures[0]?.src;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "DataDesk", item: `${SITE_URL}${DATADESK_PATH}` },
        { "@type": "ListItem", position: 3, name: snapshot.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "AnalysisNewsArticle",
      headline: snapshot.title,
      description: snapshot.description,
      url,
      mainEntityOfPage: url,
      datePublished: snapshot.date,
      ...(image ? { image: [`${SITE_URL}${image}`] } : {}),
      author: { ...ORGANIZATION, url: `${SITE_URL}/` },
      publisher: ORGANIZATION,
      about: { "@type": "Thing", name: `${snapshot.conference} men's basketball` },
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
