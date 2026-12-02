"use client";

// /football/cfpseedstats: how often CFP seeding ballots are submitted, when,
// and what people chose (backend GET /football/cfp_seeding/stats). Same
// look as the What If analytics page (WhatIfAnalysisDashboard).

import SeedingTable from "@/components/features/football/whatif/SeedingTable";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { TableSkeleton } from "@/components/ui/LoadingSkeleton";
import TeamLogo from "@/components/ui/TeamLogo";
import { useCfpSeedingStats, type CfpSeedingStats } from "@/hooks/useFootballCfpSeeding";
import type { TitleSeedRow } from "@/types/football";
import { useMemo, useState } from "react";

const PERIODS = [
  ["hour", "Past hour"],
  ["24h", "Past 24 hours"],
  ["7", "7 days"],
  ["30", "30 days"],
  ["all", "All time"],
] as const;
const number = new Intl.NumberFormat("en-US");
const panel = "rounded-2xl border border-solid border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900";
const DEFAULT_LOGO = "/images/team_logos/default.png";

function localDateTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
  }).format(date);
}

function hourLabel(hour: number) {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return `${hour % 12} ${hour < 12 ? "AM" : "PM"}`;
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2.5 min-w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div
        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
        style={{ width: `${max ? Math.max((value / max) * 100, 2) : 0}%` }}
      />
    </div>
  );
}

function Card({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className={panel}>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">{value}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
    </div>
  );
}

function Entry({ id, info }: { id: string; info: CfpSeedingStats["entry_info"] }) {
  const e = info[id];
  if (!e) return <span className="text-slate-400">{id}</span>;
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap" title={e.team_name}>
      <TeamLogo logoUrl={e.logo_url || DEFAULT_LOGO} teamName={e.team_name} size={16} noLink showTooltip={false} />
      <span>{e.team_name}</span>
      {e.result && (
        <span
          className={
            e.result === "W"
              ? "rounded bg-green-100 px-1 text-[10px] font-bold text-green-700 dark:bg-green-900 dark:text-green-200"
              : "rounded bg-red-100 px-1 text-[10px] font-bold text-red-700 dark:bg-red-900 dark:text-red-200"
          }
        >
          {e.result}
        </span>
      )}
    </span>
  );
}

function toTableRows(rows: CfpSeedingStats["seed_rows"]): TitleSeedRow[] {
  return rows
    .filter((r) => r.in_field > 0)
    .map((r, i) => ({
      team_id: i + 1,
      team_name: r.team_name,
      conference: r.conference ?? "",
      logo_url: r.logo_url ?? DEFAULT_LOGO,
      in_title_game: true,
      title_current: 0,
      title_whatif: null,
      seeds_current: r.seeds,
      seeds_whatif: null,
      avg_seed_current: r.avg_seed,
      avg_seed_whatif: null,
    }));
}

export default function CfpSeedingStatsDashboard() {
  const [period, setPeriod] = useState("all");
  const { data, isLoading, error } = useCfpSeedingStats(period);
  const maxima = useMemo(
    () => ({
      daily: Math.max(0, ...(data?.daily.map((r) => r.submissions) ?? [])),
      hourly: Math.max(0, ...(data?.hourly.map((r) => r.submissions) ?? [])),
      g5: Math.max(0, ...(data?.g5.map((r) => r.first) ?? [])),
    }),
    [data],
  );
  const counted = data?.summary.ballots_counted ?? 0;

  return (
    <PageLayoutWrapper title="CFP Seeding Ballot Analytics" isLoading={isLoading} hideTitle>
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">Usage dashboard</p>
            <h1 className="mt-2 text-[clamp(1.5rem,3vw,2.25rem)] font-bold tracking-[-0.035em] text-slate-800 dark:text-slate-100">
              CFP Seeding Ballot Analytics
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              How often ballots are submitted on the CFP seeding page, when, and how people ranked the conference
              championship results. Choices use each browser&apos;s latest ballot in the date range.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            Date range
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            >
              {PERIODS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isLoading && <TableSkeleton rows={8} cols={5} />}
        {error && (
          <div className="rounded-2xl border border-solid border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            Unable to load ballot analytics. Please try again shortly.
          </div>
        )}
        {data && data.summary.submissions === 0 && (
          <div className="rounded-2xl border border-solid border-amber-200 bg-amber-50 p-5 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            No ballots submitted in this date range.
          </div>
        )}

        {data && data.summary.submissions > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <Card label="Submissions" value={number.format(data.summary.submissions)} detail={`${data.summary.last_hour} in the last hour, ${data.summary.last_24h} in 24 hours`} />
              <Card label="Browsers" value={number.format(data.summary.browsers)} detail="Different people (one per browser)" />
              <Card label="Resubmissions" value={number.format(data.summary.resubmissions)} detail="Ballots changed and sent again" />
              <Card label="Unique ballots" value={number.format(data.summary.unique_ballots)} detail="Distinct rankings submitted" />
              <Card label="Latest activity" value={localDateTime(data.summary.latest_submission)} detail={`First: ${localDateTime(data.summary.first_submission)} (Central)`} />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <section className={panel}>
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Submissions by day</h2>
                <div className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-2">
                  {data.daily
                    .slice(-30)
                    .reverse()
                    .map((row) => (
                      <div key={row.date} className="grid grid-cols-[6rem_1fr_6rem] items-center gap-3 text-sm">
                        <span>{row.date.slice(5)}</span>
                        <Bar value={row.submissions} max={maxima.daily} />
                        <span className="text-right">
                          <span className="font-semibold">{row.submissions}</span>
                          <span className="text-xs text-slate-500"> / {row.browsers} people</span>
                        </span>
                      </div>
                    ))}
                </div>
              </section>
              <section className={panel}>
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Time of day (Central)</h2>
                <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
                  {data.hourly.map((row) => (
                    <div key={row.hour}>
                      <div className="mb-1 flex justify-between text-xs text-slate-500">
                        <span>{hourLabel(row.hour)}</span>
                        <span>{row.submissions}</span>
                      </div>
                      <Bar value={row.submissions} max={maxima.hourly} />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className={panel}>
              <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">How people ranked seeds 1–11</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {counted} ballot{counted === 1 ? "" : "s"} (each browser&apos;s latest). Cards in starting order; each
                cell is how many ballots put that card at that place.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="text-xs">
                  <thead>
                    <tr className="text-slate-500">
                      <th className="py-1 pr-3 text-left font-normal">Card</th>
                      <th className="px-2 py-1 text-right font-normal">Start</th>
                      <th className="px-2 py-1 text-right font-normal">Avg</th>
                      <th className="px-2 py-1 text-right font-normal">Up</th>
                      <th className="px-2 py-1 text-right font-normal">Down</th>
                      {data.entries[0]?.spots.map((_, i) => (
                        <th key={i} className="w-7 py-1 text-center font-semibold">
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.entries.map((e) => (
                      <tr key={e.id} className="border-0 border-t border-solid border-slate-100 dark:border-slate-800">
                        <td className="py-1 pr-3">
                          <Entry id={e.id} info={data.entry_info} />
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">{e.default_spot}</td>
                        <td className="px-2 py-1 text-right font-semibold">{e.avg_spot ?? "—"}</td>
                        <td className="px-2 py-1 text-right text-green-700 dark:text-green-400">{e.moved_up || ""}</td>
                        <td className="px-2 py-1 text-right text-red-600 dark:text-red-400">{e.moved_down || ""}</td>
                        {e.spots.map((c, i) => (
                          <td
                            key={i}
                            className={i + 1 === e.default_spot ? "py-1 text-center outline outline-1 outline-slate-300" : "py-1 text-center"}
                            style={c ? { backgroundColor: `rgba(0, 151, 178, ${0.1 + 0.6 * (counted ? c / counted : 0)})` } : undefined}
                          >
                            {c || ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Outlined cell = the card&apos;s starting place.</p>
            </section>

            <div className="grid gap-6 xl:grid-cols-2">
              <section className={panel}>
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Group of 5 ranked first</h2>
                <div className="mt-5 space-y-3">
                  {data.g5.map((row) => (
                    <div key={row.id} className="grid grid-cols-[minmax(8rem,12rem)_1fr_5rem] items-center gap-3 text-sm">
                      <Entry id={row.id} info={data.entry_info} />
                      <Bar value={row.first} max={maxima.g5} />
                      <span className="text-right">
                        <span className="font-semibold">{row.first}</span>
                        <span className="text-xs text-slate-500"> · avg {row.avg_spot ?? "—"}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
              <section className={panel}>
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Crowd seed odds</h2>
                <p className="mt-1 mb-3 text-xs text-slate-500 dark:text-slate-400">
                  Each team&apos;s chance at each seed, averaged over the ballots, with our title-game odds.
                </p>
                <SeedingTable rows={toTableRows(data.seed_rows)} hasCalculated={false} />
              </section>
            </div>

            <section className={`${panel} p-0`}>
              <div className="p-5">
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Recent submissions</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-0 border-y border-solid border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/70">
                    <tr>
                      <th className="px-5 py-3">Submitted</th>
                      <th className="px-5 py-3">Browser</th>
                      <th className="px-5 py-3">Cards moved</th>
                      <th className="px-5 py-3">Top 3</th>
                      <th className="px-5 py-3">G5 #1</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((row) => (
                      <tr key={row.id} className="border-0 border-t border-solid border-slate-100 dark:border-slate-800">
                        <td className="px-5 py-3 whitespace-nowrap">{localDateTime(row.submitted_at)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{row.browser}</td>
                        <td className="px-5 py-3">{row.moved}</td>
                        <td className="px-5 py-3">
                          <span className="flex flex-wrap gap-3">
                            {row.top.map((id) => (
                              <Entry key={id} id={id} info={data.entry_info} />
                            ))}
                          </span>
                        </td>
                        <td className="px-5 py-3">{row.g5_top ? <Entry id={row.g5_top} info={data.entry_info} /> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </section>
    </PageLayoutWrapper>
  );
}
