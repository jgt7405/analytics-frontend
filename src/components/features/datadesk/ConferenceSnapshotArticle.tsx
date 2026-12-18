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
import { conferenceLogoPath } from "@/lib/display-names";
import { conferencePagePath } from "@/lib/conference-pages";
import { BRAND } from "./brand";
import { formatSnapshotDate } from "./format";

const pad = (n: number) => String(n).padStart(2, "0");

function Figure({ figure }: { figure: SnapshotFigure }) {
  // Saved at 2x, so half the pixel width is the natural display width.
  const naturalWidth = Math.round(figure.width / 2);
  const { mobile, wide } = figure;
  return (
    <figure className="mx-auto w-full" style={{ maxWidth: naturalWidth }}>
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
              sizes={`(max-width: 768px) ${wide ? "640px" : "100vw"}, ${naturalWidth}px`}
              className="h-auto w-full"
            />
          </a>
        </div>
      </div>
      {wide && (
        <p className="mt-2 text-xs font-medium text-slate-500 md:hidden dark:text-slate-400">
          ← Swipe to see all of it, or tap to open full size →
        </p>
      )}
      <figcaption className="mt-3 flex flex-col gap-1 text-sm leading-snug text-slate-500 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 dark:text-slate-400">
        <span>{figure.caption}</span>
        <Link
          href={figure.livePath}
          className="shrink-0 font-semibold text-[#007F98] underline decoration-[#007F98]/30 underline-offset-4 hover:decoration-current dark:text-[#41B8D5]"
        >
          See it live →
        </Link>
      </figcaption>
    </figure>
  );
}

export default function ConferenceSnapshotArticle({
  snapshot,
}: {
  snapshot: ConferenceSnapshot;
}) {
  const dateLabel = formatSnapshotDate(snapshot.date);
  const sportLabel =
    snapshot.sport === "basketball" ? "Basketball" : "Football";
  const livePages: [string, string][] = [
    ["Wins", "wins"],
    ["Standings", "standings"],
    ["Schedule", "schedule"],
    ["TWV", "twv"],
    ["Conf Tourney", "conf-tourney"],
    ["Seed", "seed"],
    ["NCAA Tourney", "ncaa-tourney"],
  ];

  return (
    <article className="mx-auto w-full max-w-[1100px] px-4 pb-20 pt-6 text-slate-800 md:px-8 md:pt-10 dark:text-slate-200">
      {/* Masthead: title on the left; on wide screens the contents sit to
          its right, so the header stays short. */}
      <header className="relative overflow-hidden rounded-3xl ring-1 ring-inset ring-slate-200 bg-gradient-to-br from-white via-white to-[#F2F8FA] px-5 py-6 shadow-[0_22px_55px_-36px_rgb(15_23_42/0.4)] md:px-8 md:py-8 dark:ring-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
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
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:items-center">
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              DataDesk <span className="mx-1.5 text-slate-300">/</span>{" "}
              {sportLabel} <span className="mx-1.5 text-slate-300">/</span>{" "}
              Conference Snapshot
            </p>
            <div className="mt-4 flex items-center gap-4">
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
            <p className="mb-0 mt-4 max-w-[58ch] text-lg leading-snug text-slate-600 md:text-xl dark:text-slate-300">
              {snapshot.dek}
            </p>
            <p className="mb-0 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
              <time
                dateTime={snapshot.date}
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                As of {dateLabel}
              </time>
              <span aria-hidden="true">·</span>
              <span>JThom Analytics</span>
              <span aria-hidden="true">·</span>
              <span>Based on 1,000 simulated seasons</span>
            </p>
          </div>
          <nav
            aria-label="In this snapshot"
            className="hidden rounded-2xl bg-white/70 px-4 py-3 ring-1 ring-inset ring-slate-200/70 lg:block dark:bg-slate-800/60 dark:ring-slate-700"
          >
            <p className="m-0 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              In this snapshot
            </p>
            <ol className="mb-0 mt-2 list-none space-y-0.5 p-0 text-[0.8125rem]">
              {snapshot.sections.map((section, i) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="group flex gap-2.5 leading-5 text-slate-700 no-underline hover:text-[#007F98] dark:text-slate-300 dark:hover:text-white"
                  >
                    <span className="w-4 shrink-0 font-mono text-[0.6875rem] leading-5 text-slate-400">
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
            <div className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">
              {stat.note}
            </div>
          </div>
        ))}
      </section>

      {snapshot.intro && (
        <div className="mt-10 max-w-[70ch] space-y-5 text-[1.0625rem] leading-[1.75] md:text-lg [&_strong]:font-semibold [&_strong]:text-[#071D43] dark:[&_strong]:text-white">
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
          <div className="max-w-[70ch]">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{
                  background: BRAND.darkTeal,
                }}
              >
                {pad(i + 1)}
              </span>
              <span
                className="text-xs font-bold uppercase tracking-[0.16em]"
                style={{ color: BRAND.darkTeal }}
              >
                {section.kicker}
              </span>
            </div>
            <h2 className="mt-3 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] text-[#071D43] md:text-[2.25rem] dark:text-white">
              {section.heading}
            </h2>
          </div>
          {/* The chart leads; the commentary reads below it. */}
          <div className="mt-6 space-y-10">
            {section.figures.map((figure) => (
              <Figure key={figure.src} figure={figure} />
            ))}
          </div>
          <div className="mt-6 max-w-[70ch] space-y-4 text-[1.0625rem] leading-[1.75] md:text-lg [&_strong]:font-semibold [&_strong]:text-[#071D43] dark:[&_strong]:text-white">
            {section.body}
          </div>
          {section.after && (
            <div className="mt-4 max-w-[70ch] space-y-4 text-[1.0625rem] leading-[1.75] md:text-lg [&_strong]:font-semibold [&_strong]:text-[#071D43] dark:[&_strong]:text-white">
              {section.after}
            </div>
          )}
        </section>
      ))}

      {/* What to watch */}
      <section
        aria-labelledby="watch"
        className="mt-20 rounded-3xl p-[1.5px] md:mt-28"
        style={{
          background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.cyan})`,
        }}
      >
        <div className="rounded-[calc(1.5rem-1.5px)] bg-white px-5 py-8 md:px-10 md:py-10 dark:bg-slate-900">
          <h2
            id="watch"
            className="text-2xl font-extrabold tracking-tight text-[#071D43] md:text-3xl dark:text-white"
          >
            What to watch
          </h2>
          <ul className="mt-6 list-none space-y-4 p-0">
            {snapshot.watch.map((item) => (
              <li key={item.date} className="flex gap-4">
                <span
                  className="mt-0.5 inline-flex h-7 min-w-[4.25rem] shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold text-white"
                  style={{ background: BRAND.darkTeal }}
                >
                  {item.date}
                </span>
                <span className="text-base leading-relaxed md:text-[1.0625rem]">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Outro */}
      <div className="mt-12 max-w-[70ch] space-y-6">
        <div className="text-[1.0625rem] leading-[1.75] md:text-lg">
          {snapshot.outro}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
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
                className="rounded-full bg-white px-3.5 no-underline ring-1 ring-inset ring-slate-200 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:ring-[#007F98] hover:text-[#007F98] dark:ring-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        <p className="pt-5 text-xs leading-relaxed text-slate-500 shadow-[inset_0_1px_0_rgb(226_232_240)] dark:text-slate-400">
          This is a snapshot. Every number and chart above is as of {dateLabel}{" "}
          and won&apos;t change. Projections come from 1,000 simulated seasons
          using composite ratings based on KenPom, Bart Torvik and EvanMiya.
        </p>
      </div>
    </article>
  );
}
