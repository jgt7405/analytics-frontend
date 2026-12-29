// A conference's permanent DataDesk page: its newest snapshot in brief, the
// earlier ones, and its live pages. Server component, static like the articles.

import Image from "next/image";
import Link from "next/link";
import {
  DATADESK_PATH,
  conferenceHubPath,
  conferenceSnapshotPath,
  latestPerConference,
} from "@/content/datadesk/conference-snapshots";
import { snapshotLeadFigure, snapshotSubject } from "@/content/datadesk/seo";
import type { ConferenceSnapshot } from "@/content/datadesk/types";
import { conferenceLogoPath } from "@/lib/display-names";
import { BRAND } from "./brand";
import { ConferenceLinks, LinkGroup } from "./EndLinks";
import { formatSnapshotDate } from "./format";

const cardClass =
  "rounded-2xl bg-white px-5 py-5 ring-1 ring-inset ring-slate-200 md:px-7 md:py-6 dark:bg-slate-900 dark:ring-slate-700";
const headingClass = "m-0 text-2xl font-extrabold tracking-tight text-[#071D43] md:text-3xl dark:text-white";
const linkClass =
  "text-[#071D43] no-underline hover:text-[#007F98] hover:underline dark:text-white dark:hover:text-[#41B8D5]";

export default function ConferenceHub({ snapshots }: { snapshots: [ConferenceSnapshot, ...ConferenceSnapshot[]] }) {
  const [latest, ...earlier] = snapshots;
  const path = conferenceSnapshotPath(latest);
  const figure = snapshotLeadFigure(latest);
  const image = figure?.mobile ?? figure;
  const others = latestPerConference(latest.sport)
    .filter((s) => s.conference !== latest.conference)
    .sort((a, b) => a.conference.localeCompare(b.conference, "en"));

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-10 px-4 pb-20 pt-10 text-slate-800 md:px-8 dark:text-slate-200">
      <header>
        <p className="m-0 font-sans text-sm font-semibold">
          <Link href={DATADESK_PATH} className="text-[#007F98] no-underline hover:underline dark:text-[#41B8D5]">
            DataDesk
          </Link>
        </p>
        <div className="mt-2 flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 ring-1 ring-inset ring-slate-200 md:h-14 md:w-14">
            <Image
              src={conferenceLogoPath(latest.conference)}
              alt=""
              width={48}
              height={48}
              className="h-auto w-full object-contain"
              priority
            />
          </span>
          <h1 className="m-0 text-[2rem] font-extrabold leading-tight tracking-[-0.035em] text-[#071D43] md:text-5xl dark:text-white">
            {snapshotSubject(latest)} Analysis
          </h1>
        </div>
        <p className="mb-0 mt-3 max-w-[66ch] font-sans text-lg leading-snug text-slate-600 dark:text-slate-300">
          Our latest look at the conference, from 1,000 simulated seasons, with links to the numbers that update every
          day.
        </p>
      </header>

      <section aria-labelledby="latest" className={cardClass}>
        <p className="m-0 text-sm font-semibold text-[#007F98] dark:text-[#41B8D5]">
          Latest snapshot · <time dateTime={latest.date}>{formatSnapshotDate(latest.date)}</time>
        </p>
        <h2 id="latest" className={`${headingClass} mt-1`}>
          <Link href={path} className={linkClass}>
            {latest.title}
          </Link>
        </h2>
        <p className="mb-0 mt-2 max-w-[70ch] font-sans text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {latest.dek}
        </p>
        <dl className="mb-0 mt-5 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
          {latest.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 font-sans text-sm leading-snug text-slate-700 dark:text-slate-200">{stat.label}</dt>
              <dd className="m-0 text-2xl font-extrabold tracking-tight md:text-3xl" style={{ color: BRAND.darkTeal }}>
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        {figure && image && (
          <Link href={path} className="mt-6 block">
            <picture>
              {figure.mobile && <source media="(min-width: 768px)" srcSet={figure.src} width={figure.width} height={figure.height} />}
              <Image src={image.src} width={image.width} height={image.height} alt={figure.alt} loading="lazy" className="h-auto w-full rounded-xl bg-white" />
            </picture>
          </Link>
        )}
        <h3 className="mb-0 mt-8 text-xl font-bold tracking-[-0.015em] text-[#071D43] dark:text-white">What we found</h3>
        <ul className="mb-0 mt-3 grid list-none gap-x-8 gap-y-4 p-0 md:grid-cols-2">
          {latest.sections.map((section) => (
            <li key={section.id}>
              <span className="block font-sans text-sm text-slate-600 dark:text-slate-400">{section.kicker}</span>
              <Link href={`${path}#${section.id}`} prefetch={false} className={`${linkClass} font-semibold leading-snug`}>
                {section.heading}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {earlier.length > 0 && (
        <section aria-labelledby="earlier">
          <h2 id="earlier" className={headingClass}>
            Earlier snapshots
          </h2>
          <ul className="mb-0 mt-3 list-none space-y-3 p-0">
            {earlier.map((snapshot) => (
              <li key={snapshot.date}>
                <time dateTime={snapshot.date} className="block font-sans text-sm text-slate-600 dark:text-slate-400">
                  {formatSnapshotDate(snapshot.date)}
                </time>
                <Link href={conferenceSnapshotPath(snapshot)} className={`${linkClass} font-semibold`}>
                  {snapshot.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-6">
        <ConferenceLinks snapshot={latest} />
        {others.length > 0 && (
          <LinkGroup
            label="Other conferences"
            links={others.map((s) => ({ href: conferenceHubPath(s), label: s.conference }))}
            prefetch={false}
          />
        )}
      </div>
    </div>
  );
}
