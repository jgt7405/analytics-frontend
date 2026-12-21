import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConferenceSnapshotArticle from "@/components/features/datadesk/ConferenceSnapshotArticle";
import {
  CONFERENCE_SNAPSHOTS,
  conferenceSnapshotPath,
  findConferenceSnapshot,
} from "@/content/datadesk/conference-snapshots";
import { formatSnapshotDate } from "@/components/features/datadesk/format";

// Snapshots are fixed once published: every page is built ahead of time and
// any other conference or date is a 404.
export const dynamicParams = false;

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

export default async function BasketballConferenceSnapshotPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { conference, date } = await params;
  const snapshot = findConferenceSnapshot("basketball", conference, date);
  if (!snapshot) notFound();
  return <ConferenceSnapshotArticle snapshot={snapshot} />;
}
