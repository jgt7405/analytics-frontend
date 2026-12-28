// Layout for a DataDesk conference snapshot (src/content/datadesk). Server
// component: the page is static HTML plus saved images, no data requests.
// Colors come from ./brand (brand standards, "DataDesk articles"). Outlines
// use ring-*, not border-*: Tailwind preflight is off here, so border-* sets
// no border style and draws nothing.

import Image from "next/image";
import Link from "next/link";
import type {
  ConferenceSnapshot,
  SnapshotFigure,
} from "@/content/datadesk/types";
import {
  DATADESK_PATH,
  conferenceSnapshotPath,
  publishedSnapshots,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";
import { conferenceLogoPath, teamPagePath } from "@/lib/display-names";
import { conferencePagePath } from "@/lib/conference-pages";
import { BRAND } from "./brand";
import { formatSnapshotDate } from "./format";

const pad = (n: number) => String(n).padStart(2, "0");
const proseClass = "font-sans max-w-[76ch] space-y-4 text-base leading-[1.75] md:text-[1.0625rem] [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_strong]:font-semibold [&_strong]:text-[#071D43] dark:[&_strong]:text-white";
const pillClass = "rounded-full bg-white px-3.5 no-underline ring-1 ring-inset ring-slate-200 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:ring-[#007F98] hover:text-[#007F98] dark:ring-slate-700 dark:bg-slate-900 dark:text-slate-200";
const endLabelClass = "text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400";
const titleColor = "text-[#071D43] dark:text-white";

// Sections and figures marked mayDrop: everything we wrote turns red.
const RED = "text-[#D71920] dark:text-[#FF7A7F]";
const redProseClass = `font-sans max-w-[76ch] space-y-4 text-base leading-[1.75] md:text-[1.0625rem] [&_strong]:font-semibold ${RED}`;

function MayDropLabel() {
  return (
    <span className="inline-block whitespace-nowrap rounded-full bg-[#D71920] px-2.5 py-1 text-[0.6875rem] font-bold uppercase leading-none tracking-[0.1em] text-white">
      Considering dropping
    </span>
  );
}

function Figure({ figure, red }: { figure: SnapshotFigure; red?: boolean }) {
  // Saved at 2x, so half the pixel width is the natural display width.
  const displayWidth = figure.displayWidth ?? Math.round(figure.width / 2);
  const { mobile, wide } = figure;
  // Left-aligned with the text column, not centered.
  return (
    <div className="w-full" style={{ maxWidth: displayWidth }}>
      {figure.mayDrop && (
        <div className="mb-2">
          <MayDropLabel />
        </div>
      )}
      {figure.title && (
        <h3
          className={`mb-4 mt-0 text-xl font-bold leading-snug tracking-[-0.015em] md:text-2xl ${red ? RED : titleColor}`}
        >
          {figure.title}
        </h3>
      )}
      <figure className="m-0 w-full">
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70 dark:ring-slate-700">
          {mobile && (
            // Phone-width capture: readable without zooming. Lazy, so only the
            // version that is displayed gets downloaded.
            <a
              href={mobile.src}
              target="_blank"
              rel="noopener"
              className="block md:hidden"
            >
              <Image
                src={mobile.src}
                width={mobile.width}
                height={mobile.height}
                alt={figure.alt}
                loading="lazy"
                sizes="100vw"
                className="h-auto w-full"
              />
            </a>
          )}
          <div
            className={`${mobile ? "hidden md:block" : ""} ${wide ? "overflow-x-auto [overscroll-behavior-inline:contain]" : ""}`}
          >
            <a
              href={figure.src}
              target="_blank"
              rel="noopener"
              className={`block ${wide ? "min-w-[640px] md:min-w-0" : ""}`}
            >
              <Image
                src={figure.src}
                width={figure.width}
                height={figure.height}
                alt={figure.alt}
                loading="lazy"
                sizes={`(max-width: 768px) ${wide ? "640px" : "100vw"}, ${displayWidth}px`}
                className="h-auto w-full"
              />
            </a>
          </div>
        </div>
        {wide && (
          <p className="mt-2 font-sans text-xs font-medium text-slate-600 md:hidden dark:text-slate-400">
            ← Swipe to see all of it, or tap to open full size →
          </p>
        )}
        <figcaption
          className={`mt-3 flex flex-col gap-1 font-sans text-sm leading-relaxed sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 ${red ? RED : "text-slate-600 dark:text-slate-400"}`}
        >
          <span>{figure.caption}</span>
          <Link
            href={figure.livePath}
            className="shrink-0 font-semibold text-[#007F98] underline decoration-[#007F98]/30 underline-offset-4 hover:decoration-current dark:text-[#41B8D5]"
          >
            See it live →
          </Link>
        </figcaption>
      </figure>
      {figure.commentary && (
        <div className={`mt-5 ${red ? redProseClass : proseClass}`}>
          {figure.commentary}
        </div>
      )}
    </div>
  );
}

export default function ConferenceSnapshotArticle({
  snapshot,
}: {
  snapshot: ConferenceSnapshot;
}) {
  const dateLabel = formatSnapshotDate(snapshot.date);
  const dataDateLabel = formatSnapshotDate(snapshot.dataDate ?? snapshot.date);
  const sportLabel =
    snapshot.sport === "basketball" ? "Basketball" : "Football";
  const others = publishedSnapshots()
    .filter((other) => conferenceSnapshotPath(other) !== conferenceSnapshotPath(snapshot))
    .slice(0, 6);
  const livePages: [string, string][] = [
    ["Wins", "wins"],
    ["Standings", "standings"],
    ["CWV", "cwv"],
    ["Schedule", "schedule"],
    ["TWV", "twv"],
    ["Conf Tourney", "conf-tourney"],
    ["Seed", "seed"],
    ["NCAA Tourney", "ncaa-tourney"],
  ];

  return (
    <article className="mx-auto grid w-full max-w-[1320px] gap-6 px-4 pb-20 pt-10 text-slate-800 md:px-8 xl:grid-cols-[minmax(0,1fr)_240px] dark:text-slate-200">
      <aside className="hidden min-w-0 xl:col-start-2 xl:row-start-1 xl:block">
        <nav
          aria-label="In this snapshot"
          className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl bg-white px-4 py-4 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
        >
          <p className="m-0 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            In this snapshot
          </p>
          <ol className="mb-0 mt-2 list-none space-y-0.5 p-0 text-sm">
            {snapshot.sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className={`group flex gap-2.5 leading-6 no-underline ${section.mayDrop ? RED : "text-slate-700 hover:text-[#007F98] dark:text-slate-300 dark:hover:text-white"}`}
                >
                  <span
                    className={`w-4 shrink-0 font-mono text-[0.6875rem] leading-6 ${section.mayDrop ? "" : "text-slate-500"}`}
                  >
                    {pad(i + 1)}
                  </span>
                  <span className="group-hover:underline group-hover:underline-offset-4">
                    {section.kicker}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <div className="min-w-0 xl:col-start-1 xl:row-start-1">
        {/* Compact masthead. The contents remain available in the desktop sidebar. */}
        <header className="relative overflow-hidden rounded-3xl ring-1 ring-inset ring-slate-200 bg-gradient-to-br from-white via-white to-[#F2F8FA] px-5 py-5 shadow-[0_22px_55px_-36px_rgb(15_23_42/0.4)] md:px-7 md:py-6 dark:ring-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5"
            style={{
              background: `linear-gradient(90deg, ${BRAND.teal}, ${BRAND.cyan})`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-[0.07] blur-2xl"
            style={{ background: BRAND.teal }}
          />
          <div className="relative">
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                <Link href={DATADESK_PATH} className="text-inherit no-underline hover:underline">
                  DataDesk
                </Link>{" "}
                <span className="mx-1.5 text-slate-300">/</span>{" "}
                {sportLabel} <span className="mx-1.5 text-slate-300">/</span>{" "}
                Conference Snapshot
                {snapshot.draft && (
                  <span className="ml-3 rounded-full bg-[#E1F5F8] px-2.5 py-1 tracking-[0.1em] text-[#071D43]">
                    Draft
                  </span>
                )}
              </p>
              <div className="mt-3 flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ring-slate-200 bg-white p-2 shadow-sm md:h-14 md:w-14">
                  <Image
                    src={conferenceLogoPath(snapshot.conference)}
                    alt={`${snapshot.conference} logo`}
                    width={48}
                    height={48}
                    className="h-auto w-full object-contain"
                    priority
                  />
                </span>
                <h1 className="m-0 text-[2rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#071D43] md:text-5xl dark:text-white">
                  {snapshot.title}
                </h1>
              </div>
              <p className="mb-0 mt-3 max-w-[66ch] font-sans text-lg leading-snug text-slate-600 md:text-xl dark:text-slate-300">
                {snapshot.dek}
              </p>
              <p className="mb-0 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                <time
                  dateTime={snapshot.date}
                  className="font-semibold text-slate-700 dark:text-slate-200"
                >
                  {snapshot.dataDate ? dateLabel : `As of ${dateLabel}`}
                </time>
                <span aria-hidden="true">·</span>
                <span>JThom Analytics</span>
                <span aria-hidden="true">·</span>
                <span>
                  Based on 1,000 simulated seasons{snapshot.dataDate && ` as of ${dataDateLabel}`}
                </span>
              </p>
            </div>
          </div>
        </header>

        {/* Key numbers */}
        <section
          aria-label="Key numbers"
          className="mt-4 grid grid-cols-2 gap-3 md:mt-5 md:grid-cols-4 md:gap-4"
        >
          {snapshot.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl ring-1 ring-inset ring-slate-200 bg-white px-4 py-4 md:px-5 md:py-5 dark:ring-slate-700 dark:bg-slate-900"
            >
              <div
                className="text-2xl font-extrabold tracking-tight md:text-3xl"
                style={{ color: BRAND.darkTeal }}
              >
                {stat.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                {stat.label}
              </div>
              <div className="mt-1 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {stat.note}
              </div>
            </div>
          ))}
        </section>

        {snapshot.intro && (
          <div className={`mt-8 ${proseClass}`}>
            {snapshot.intro}
          </div>
        )}

        {/* Sections */}
        {snapshot.sections.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            className={`${i === 0 ? "mt-10 md:mt-12" : "mt-14 md:mt-20"} scroll-mt-24`}
          >
            <div className="max-w-[85ch]">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{
                    background: section.mayDrop ? "#D71920" : BRAND.darkTeal,
                  }}
                >
                  {pad(i + 1)}
                </span>
                <span
                  className={`text-xs font-bold uppercase tracking-[0.16em] ${section.mayDrop ? RED : ""}`}
                  style={
                    section.mayDrop ? undefined : { color: BRAND.darkTeal }
                  }
                >
                  {section.kicker}
                </span>
                {section.mayDrop && <MayDropLabel />}
              </div>
              <h2
                className={`mt-3 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] md:text-[2.25rem] ${section.mayDrop ? RED : titleColor}`}
              >
                {section.heading}
              </h2>
            </div>
            {/* The chart leads; the commentary reads below it. */}
            <div className="mt-6 space-y-10">
              {section.figures.map((figure) => (
                <Figure
                  key={figure.src}
                  figure={figure}
                  red={section.mayDrop || figure.mayDrop}
                />
              ))}
            </div>
            {section.body && (
              <div
                className={`mt-6 ${section.mayDrop ? redProseClass : proseClass}`}
              >
                {section.body}
              </div>
            )}
            {section.after && (
              <div
                className={`mt-4 ${section.mayDrop ? redProseClass : proseClass}`}
              >
                {section.after}
              </div>
            )}
          </section>
        ))}

        {/* What to watch */}
        <section
          aria-labelledby="watch"
          className="mt-16 rounded-3xl p-[1.5px] md:mt-20"
          style={{
            background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.cyan})`,
          }}
        >
          <div className="rounded-[calc(1.5rem-1.5px)] bg-white px-5 py-6 md:px-8 md:py-8 dark:bg-slate-900">
            <h2
              id="watch"
              className="m-0 text-2xl font-extrabold tracking-tight text-[#071D43] md:text-3xl dark:text-white"
            >
              What to watch
            </h2>
            <ul className="mb-0 mt-3 list-none space-y-0 p-0">
              {snapshot.watch.map((item) => (
                <li key={item.date} className="flex gap-3 py-4 shadow-[inset_0_-1px_0_rgb(226_232_240)] last:shadow-none sm:gap-4 dark:shadow-none">
                  <span
                    className="mt-0.5 inline-flex h-7 min-w-[4.25rem] shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold text-white"
                    style={{ background: BRAND.darkTeal }}
                  >
                    {item.date}
                  </span>
                  <div className="min-w-0 flex-1 space-y-2 font-sans">
                    {item.matchups.map(({ away, home, href }) => (
                      <Link
                        key={`${away.name}-${home.name}`}
                        href={href}
                        aria-label={`${away.name} at ${home.name}: view schedule`}
                        className="flex w-fit flex-wrap items-center gap-x-2 gap-y-1 rounded-md text-sm font-semibold text-[#071D43] underline decoration-[#007F98]/30 underline-offset-4 hover:text-[#007F98] hover:decoration-current dark:text-slate-100 dark:hover:text-[#41B8D5]"
                      >
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <Image src={away.logo} alt="" width={24} height={24} className="h-5 w-5 object-contain sm:h-6 sm:w-6" />
                          {away.name}
                        </span>
                        <span className="font-normal text-slate-500">at</span>
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <Image src={home.logo} alt="" width={24} height={24} className="h-5 w-5 object-contain sm:h-6 sm:w-6" />
                          {home.name}
                          <span aria-hidden="true" className="hidden text-[#007F98] sm:inline">&#8594;</span>
                        </span>
                      </Link>
                    ))}
                    <p className="m-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300 [&_strong]:font-semibold [&_strong]:text-[#071D43] dark:[&_strong]:text-white">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Outro */}
        <div className="mt-12 max-w-[76ch] space-y-6">
          <div className="font-sans text-base leading-[1.75] md:text-[1.0625rem]">
            {snapshot.outro}
          </div>
          <div>
            <p className={endLabelClass}>
              Today&apos;s {snapshot.conference} numbers
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {livePages.map(([label, slug]) => (
                <Link
                  key={slug}
                  href={conferencePagePath(
                    snapshot.sport,
                    slug,
                    snapshot.conference,
                  )}
                  className={pillClass}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className={endLabelClass}>{snapshot.conference} team pages</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {snapshot.teams.map((team) => (
                <Link
                  key={team}
                  href={teamPagePath(snapshot.sport, team)}
                  prefetch={false}
                  className={pillClass}
                >
                  {team}
                </Link>
              ))}
            </div>
          </div>
          {others.length > 0 && (
            <div>
              <p className={endLabelClass}>More from the DataDesk</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {others.map((other) => (
                  <Link key={conferenceSnapshotPath(other)} href={conferenceSnapshotPath(other)} className={pillClass}>
                    {snapshotLinkLabel(other)}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <p className="pt-5 font-sans text-xs leading-relaxed text-slate-500 shadow-[inset_0_1px_0_rgb(226_232_240)] dark:text-slate-400">
            This is a snapshot. Every number and chart above is as of {dataDateLabel}{" "}
            and won&apos;t change. Projections come from 1,000 simulated seasons
            using composite ratings based on KenPom, Bart Torvik and EvanMiya.
          </p>
        </div>
      </div>
    </article>
  );
}
