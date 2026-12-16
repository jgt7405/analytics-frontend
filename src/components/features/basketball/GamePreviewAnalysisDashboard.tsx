"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { TableSkeleton } from "@/components/ui/LoadingSkeleton";
import { useGamePreviewAnalysis } from "@/hooks/useGamePreviewAnalysis";
import { ANALYSIS_PERIODS, activityHeading, activityLabel } from "@/lib/analysis-periods";
import { teamLabel, teamPagePath } from "@/lib/display-names";
import type { GamePreviewAnalysisResponse } from "@/types/game-preview-analysis";

// Which games and teams visitors open on the game preview page. Styled like
// CompareAnalysisDashboard. Every team links to its team page and every game
// to its preview (a played game's preview shows the game list instead).

const number = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });
const panel = "rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900";
const heading = "text-xl font-bold text-slate-700 dark:text-slate-200";
const note = "mt-1 text-xs text-slate-500 dark:text-slate-400";
const link = "font-medium text-cyan-700 underline-offset-2 hover:underline dark:text-cyan-400";

function localDateTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value.replace(/([+-]\d{2})$/, "$1:00"));
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    timeZone: "America/Chicago",
  }).format(date);
}

/** "2026-12-09" -> "Dec 9". */
function gameDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

function previewPath(game: string) {
  return `/basketball/game-preview/?game=${encodeURIComponent(game)}`;
}

function TeamLink({ name }: { name: string }) {
  return <Link href={teamPagePath("basketball", name)} prefetch={false} className={link}>{teamLabel("basketball", name)}</Link>;
}

/** "at" between away and home; "vs" for a neutral-site game. */
function siteWord(neutral: boolean | undefined) {
  return neutral ? "vs" : "at";
}

function Matchup({ away, home, neutral }: { away: string; home: string; neutral?: boolean }) {
  return <><TeamLink name={away} /> <span className="text-slate-400">{siteWord(neutral)}</span> <TeamLink name={home} /></>;
}

function Bar({ value, max }: { value: number; max: number }) {
  return <div className="h-2.5 min-w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
    <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${max ? Math.max(value / max * 100, 2) : 0}%` }} />
  </div>;
}

function Card({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">{value}</p>
    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
  </div>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-slate-500 dark:text-slate-400">{children}</p>;
}

function maxOf(values: number[]) {
  return Math.max(0, ...values);
}

function Dashboard({ data }: { data: GamePreviewAnalysisResponse }) {
  const { summary } = data;
  const [teamSort, setTeamSort] = useState<"views" | "visitors" | "games">("views");
  const teams = useMemo(
    () => [...data.teams].sort((a, b) => b[teamSort] - a[teamSort] || b.views - a.views || a.team.localeCompare(b.team)),
    [data.teams, teamSort],
  );
  const maxima = {
    teams: maxOf(teams.map((row) => row[teamSort])),
    games: maxOf(data.games.map((row) => row.views)),
    daily: maxOf(data.daily.map((row) => row.views)),
  };
  const openRate = summary.page_views ? summary.views / summary.page_views : null;

  return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card label="Games opened" value={number.format(summary.views)} detail={openRate === null ? "Previews opened" : `vs ${number.format(summary.page_views)} game preview page views (${percent.format(Math.min(openRate, 1))})`} />
      <Card label="Visitors" value={number.format(summary.visitors)} detail="Opened at least one game" />
      <Card label="Different games" value={number.format(summary.games)} detail={summary.visitors ? `${(summary.views / summary.visitors).toFixed(1)} games per visitor` : "—"} />
      <Card label="Different teams" value={number.format(summary.teams)} detail="In at least one opened game" />
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <section className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className={heading}>Most-viewed teams</h2>
            <p className={note}>Every opened game counts for both of its teams.</p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">Rank by
            <select value={teamSort} onChange={(event) => setTeamSort(event.target.value as typeof teamSort)} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
              <option value="views">Views</option>
              <option value="visitors">Visitors</option>
              <option value="games">Games</option>
            </select>
          </label>
        </div>
        <div className="mt-5 max-h-[28rem] space-y-3 overflow-y-auto pr-2">
          {teams.map((row, index) => <div key={row.team} title={`${row.team}: ${row.views} views by ${row.visitors} visitors across ${row.games} games`} className="grid grid-cols-[1.5rem_minmax(7rem,11rem)_1fr_auto] items-center gap-3 text-sm">
            <span className="text-right text-xs text-slate-400">{index + 1}</span>
            <div className="min-w-0"><p className="truncate"><TeamLink name={row.team} /></p><p className="truncate text-xs text-slate-500 dark:text-slate-400">{row.conference || "Unknown conference"}</p></div>
            <Bar value={row[teamSort]} max={maxima.teams} />
            <span className="whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400"><span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{row[teamSort]}</span>{teamSort !== "games" && ` · ${row.games} ${row.games === 1 ? "game" : "games"}`}</span>
          </div>)}
          {!teams.length && <Empty>No games opened in this period.</Empty>}
        </div>
      </section>

      <section className={panel}>
        <h2 className={heading}>Most-viewed games</h2>
        <p className={note}>Opens per game; &ldquo;Preview&rdquo; goes to the game&apos;s page.</p>
        <div className="mt-5 max-h-[28rem] space-y-3 overflow-y-auto pr-2">
          {data.games.map((row, index) => <div key={row.game} title={`${row.away} ${siteWord(row.neutral)} ${row.home} (${gameDate(row.date)}): ${row.views} views by ${row.visitors} visitors; last ${localDateTime(row.latest)}`} className="grid grid-cols-[1.5rem_minmax(9rem,16rem)_1fr_auto] items-center gap-3 text-sm">
            <span className="text-right text-xs text-slate-400">{index + 1}</span>
            <div className="min-w-0">
              <p className="truncate"><Matchup away={row.away} home={row.home} neutral={row.neutral} /></p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{gameDate(row.date)} · <Link href={previewPath(row.game)} prefetch={false} className={link}>Preview</Link></p>
            </div>
            <Bar value={row.views} max={maxima.games} />
            <span className="whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400"><span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{row.views}</span> · {row.visitors} {row.visitors === 1 ? "visitor" : "visitors"}</span>
          </div>)}
          {!data.games.length && <Empty>No games opened in this period.</Empty>}
        </div>
      </section>
    </div>

    <section className={panel}>
      <h2 className={heading}>{activityHeading("Games opened", data.daily_bucket)}</h2>
      <div className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-2">
        {data.daily.slice(-30).reverse().map((row) => <div key={row.date} title={`${row.date}: ${row.views} games opened by ${row.visitors} visitors`} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 text-sm">
          <span>{activityLabel(row.date, data.daily_bucket)}</span>
          <Bar value={row.views} max={maxima.daily} />
          <span className="whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400"><span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{row.views}</span> · {row.visitors} visitors</span>
        </div>)}
        {!data.daily.length && <Empty>No activity in this period.</Empty>}
      </div>
    </section>

    <section className={`${panel} p-0`}>
      <div className="p-5"><h2 className={heading}>Recently opened games</h2><p className={note}>Newest first.</p></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/70"><tr><th className="px-5 py-3">When</th><th className="px-5 py-3">Game</th><th className="px-5 py-3">Game date</th><th className="px-5 py-3">Preview</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.recent.map((row, index) => <tr key={`${row.occurred_at}-${row.game}-${index}`}><td className="whitespace-nowrap px-5 py-3">{localDateTime(row.occurred_at)}</td><td className="px-5 py-3"><Matchup away={row.away} home={row.home} neutral={row.neutral} /></td><td className="whitespace-nowrap px-5 py-3">{gameDate(row.date)}</td><td className="px-5 py-3"><Link href={previewPath(row.game)} prefetch={false} className={link}>Open</Link></td></tr>)}
          {!data.recent.length && <tr><td colSpan={4} className="px-5 py-4 text-slate-500">No games opened in this period.</td></tr>}
        </tbody>
      </table></div>
    </section>
  </>;
}

export default function GamePreviewAnalysisDashboard() {
  const [period, setPeriod] = useState("30");
  const { data, isLoading, error } = useGamePreviewAnalysis(period);

  return <PageLayoutWrapper title="Basketball Game Preview Analytics" isLoading={isLoading} hideTitle>
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">Usage dashboard</p>
          <h1 className="mt-2 text-[clamp(1.5rem,3vw,2.25rem)] font-bold tracking-[-0.035em] text-slate-800 dark:text-slate-100">Basketball Game Preview Analytics</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Which games and teams visitors open on the <Link href="/basketball/game-preview/" className={link}>Game Preview</Link> page.</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">Date range
          <select value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
            {ANALYSIS_PERIODS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>

      {isLoading && <TableSkeleton rows={8} cols={4} />}
      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">Unable to load game preview analytics. Please try again shortly.</div>}
      {data && !data.tracking_since && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">Game preview tracking is ready, but no games have been opened since it started. Numbers appear here once visitors open game previews.</div>}
      {data?.tracking_since && <>
        <p className="text-xs text-slate-500 dark:text-slate-400">Tracking since {localDateTime(data.tracking_since)} · latest activity {localDateTime(data.summary.latest_event)} (Central Time). Bots are excluded.</p>
        <Dashboard data={data} />
      </>}
    </section>
  </PageLayoutWrapper>;
}
