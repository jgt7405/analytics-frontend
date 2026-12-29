import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/components/features/datadesk/brand";
import { formatSnapshotDate } from "@/components/features/datadesk/format";
import { shareOpenGraph, shareTwitter } from "@/app/metadata";
import { LinkGroup } from "@/components/features/datadesk/EndLinks";
import Footer from "@/components/layout/Footer";
import JsonLd, { SITE_URL } from "@/components/seo/JsonLd";
import {
  DATADESK_PATH,
  conferenceHubPath,
  conferenceSnapshotPath,
  latestPerConference,
  listedSnapshots,
  publishedSnapshots,
} from "@/content/datadesk/conference-snapshots";
import { conferenceLogoPath } from "@/lib/display-names";

// Every published DataDesk article (drafts are left out).
// Static: the list changes only when an article is added.

const TITLE = "DataDesk: College Basketball Conference Snapshots";
const DESCRIPTION =
  "In-depth looks at college basketball's conferences: projected wins, title races, NCAA tournament seeds and bids, and the best and worst results, in charts.";

const snapshots = listedSnapshots();
// The share image comes from the newest article.
const image = publishedSnapshots()[0]?.sections[0]?.figures[0]?.src ?? "/og-image.png";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: DATADESK_PATH },
  openGraph: {
    ...shareOpenGraph({ title: TITLE, description: DESCRIPTION, url: DATADESK_PATH }),
    images: [{ url: image }],
  },
  twitter: { ...shareTwitter({ title: TITLE, description: DESCRIPTION }), images: [image] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: TITLE,
  description: DESCRIPTION,
  url: `${SITE_URL}${DATADESK_PATH}`,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: snapshots.map((snapshot, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: snapshot.title,
      url: `${SITE_URL}${conferenceSnapshotPath(snapshot)}`,
    })),
  },
};

export default function DataDeskPage() {
  return (
    <>
      <div className="mx-auto w-full max-w-[1000px] px-4 pb-20 pt-10 text-slate-800 md:px-8 dark:text-slate-200">
        <JsonLd data={structuredData} />
        <h1 className="m-0 text-[2rem] font-extrabold leading-tight tracking-[-0.035em] text-[#071D43] md:text-5xl dark:text-white">
          DataDesk
        </h1>
        <p className="mb-0 mt-3 max-w-[66ch] font-sans text-lg leading-snug text-slate-600 dark:text-slate-300">
          In-depth looks at college basketball&apos;s conferences, from 1,000
          simulated seasons. Each one is a snapshot of the numbers on its date.
        </p>
        <ul className="mb-0 mt-8 list-none space-y-4 p-0">
          {snapshots.map((snapshot) => (
            <li
              key={conferenceSnapshotPath(snapshot)}
              className="relative flex gap-4 rounded-2xl bg-white px-5 py-5 ring-1 ring-inset ring-slate-200 hover:ring-[#007F98] md:px-7 md:py-6 dark:bg-slate-900 dark:ring-slate-700"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 ring-1 ring-inset ring-slate-200">
                <Image
                  src={conferenceLogoPath(snapshot.conference)}
                  alt=""
                  width={48}
                  height={48}
                  className="h-auto w-full object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="m-0 text-sm font-semibold text-[#007F98] dark:text-[#41B8D5]">
                  {snapshot.conference} · <time dateTime={snapshot.date}>{formatSnapshotDate(snapshot.date)}</time>
                </p>
                <h2 className="m-0 mt-1 text-xl font-bold leading-snug tracking-[-0.015em] md:text-2xl">
                  {/* The whole card is the link's target. */}
                  <Link
                    href={conferenceSnapshotPath(snapshot)}
                    className="text-[#071D43] no-underline after:absolute after:inset-0 after:content-[''] hover:underline dark:text-white"
                    style={{ textDecorationColor: BRAND.teal }}
                  >
                    {snapshot.title}
                  </Link>
                </h2>
                <p className="mb-0 mt-2 font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {snapshot.dek}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <LinkGroup
            label="By conference"
            links={latestPerConference("basketball")
              .sort((a, b) => a.conference.localeCompare(b.conference, "en"))
              .map((s) => ({ href: conferenceHubPath(s), label: s.conference }))}
            prefetch={false}
          />
        </div>
      </div>
      {/* The site's bottom menu (Methodology, Contact, Social Media, DataDesk). */}
      <Footer />
    </>
  );
}
