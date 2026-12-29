import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { shareOpenGraph, shareTwitter } from "@/app/metadata";
import ConferenceHub from "@/components/features/datadesk/ConferenceHub";
import Footer from "@/components/layout/Footer";
import JsonLd, { SITE_URL } from "@/components/seo/JsonLd";
import { SEASONS } from "@/config/seasons";
import {
  DATADESK_PATH,
  conferenceHubPath,
  conferenceSnapshotPath,
  conferenceSnapshots,
  latestPerConference,
} from "@/content/datadesk/conference-snapshots";
import { datadeskHubFallbackPath } from "@/content/datadesk/redirects";
import { snapshotLeadFigure, snapshotSubject } from "@/content/datadesk/seo";

// Each conference's permanent page (/datadesk/basketball/sec/). The articles
// are dated, so each new one starts over in search; this address stays and
// shows the newest. It sums the article up rather than repeating it, so the
// two aren't duplicates and each is its own canonical.

interface Params {
  conference: string;
}

export function generateStaticParams(): Params[] {
  return latestPerConference("basketball").map((s) => ({ conference: s.conferenceSlug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const [latest] = conferenceSnapshots("basketball", (await params).conference);
  if (!latest) return {};
  const subject = snapshotSubject(latest);
  const title = `${subject} ${SEASONS.basketball.current}: Analysis & Projections`;
  const description = `${subject} analysis from 1,000 simulated seasons: who's favored to win the league, NCAA tournament odds and seeds, schedule difficulty, and the best and worst results.`;
  const path = conferenceHubPath(latest);
  const figure = snapshotLeadFigure(latest);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...shareOpenGraph({ title, description, url: path }),
      ...(figure ? { images: [{ url: figure.src, width: figure.width, height: figure.height, alt: figure.alt }] } : {}),
    },
    twitter: { ...shareTwitter({ title, description }), ...(figure ? { images: [figure.src] } : {}) },
  };
}

export default async function BasketballConferencePage({ params }: { params: Promise<Params> }) {
  const { conference } = await params;
  const [latest, ...earlier] = conferenceSnapshots("basketball", conference);
  if (!latest) redirect(datadeskHubFallbackPath("basketball", conference));
  const name = `${snapshotSubject(latest)} Analysis`;
  const url = `${SITE_URL}${conferenceHubPath(latest)}`;
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "DataDesk", item: `${SITE_URL}${DATADESK_PATH}` },
              { "@type": "ListItem", position: 3, name, item: url },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name,
            url,
            dateModified: latest.date,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [latest, ...earlier].map((snapshot, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: snapshot.title,
                url: `${SITE_URL}${conferenceSnapshotPath(snapshot)}`,
              })),
            },
          },
        ]}
      />
      <ConferenceHub snapshots={[latest, ...earlier]} />
      <Footer />
    </>
  );
}
