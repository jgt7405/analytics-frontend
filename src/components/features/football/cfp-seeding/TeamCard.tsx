"use client";

// A CFP seeding ballot entry as a stat card: logo with its W / L tag, record,
// rank, rating rank, ESPN SOR / SOS ranks, TWV, TWV without a title-game
// loss, top wins and losses (opponents as logos with
// their rank; the title game ringed).

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpOpponent, CfpSeedingEntry, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";
import { cn } from "@/lib/utils";
import { entryLabel } from "./EntryChip";

const fmt = (v: number | null | undefined, digits = 2) => (v == null ? "–" : v.toFixed(digits));
const DEFAULT_LOGO = "/images/team_logos/default.png";

/** The rank: #1-25 (the CFP ranking) in blue, #26 and up (composite
 *  rating order) in gray, FCS teams unranked. */
function rankText(o: { rank?: number | null; cfp_rank: number | null }) {
  const rank = o.rank ?? o.cfp_rank;
  if (rank == null) return { text: "FCS", cfp: false };
  return { text: `#${rank}`, cfp: o.cfp_rank != null };
}

/** Opponents as logos with their rank underneath; the title game ringed. */
function OpponentLogos({ label, list }: { label: string; list: CfpOpponent[] }) {
  return (
    <div className="pt-1">
      <div className="text-gray-500 dark:text-gray-400">{label}</div>
      {list.length ? (
        <ul className="mt-0.5 flex list-none flex-wrap gap-x-1 gap-y-0.5 pl-0">
          {list.map((o, i) => {
            const rank = rankText(o);
            const name = `${o.team_name}${o.title ? " (title game)" : ""}`;
            return (
              <li
                key={`${o.team_name}-${i}`}
                title={name}
                aria-label={`${name}, ranked ${rank.text}`}
                className={cn(
                  "flex w-[1.45rem] flex-col items-center rounded",
                  o.title && "bg-amber-100 ring-1 ring-amber-400 dark:bg-amber-900/60",
                )}
              >
                <TeamLogo logoUrl={o.logo_url ?? DEFAULT_LOGO} teamName={o.team_name} size={16} noLink showTooltip={false} />
                <span className={cn("text-[9px] leading-tight", rank.cfp ? "text-blue-600 dark:text-blue-400" : "text-gray-400")}>
                  {rank.text}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="text-gray-400">None</div>
      )}
    </div>
  );
}

function StatLine({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-0.5 border-b border-gray-100 py-px dark:border-gray-700">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium whitespace-nowrap">{children}</span>
    </div>
  );
}

/** selected: the team being moved; reach: a card it can move among; out:
 *  past where it can go; normal: nothing selected (fixed: the same, for
 *  a team not playing, drawn a little grayer). */
export type CardTone = "selected" | "reach" | "out" | "normal" | "fixed";

export default function TeamCard({
  entry,
  stats,
  tone,
  corner,
  cornerTitle,
}: {
  entry: CfpSeedingEntry;
  stats: CfpTeamStats | undefined;
  tone: CardTone;
  /** Shown in the top-left corner: the seeds it can get, or its place. */
  corner?: string;
  /** Tooltip for the corner. */
  cornerTitle?: string;
}) {
  return (
    <div
      title={entryLabel(entry)}
      className={cn(
        "h-full w-[5.75rem] shrink-0 rounded-lg border px-1.5 py-1 text-[10px] leading-snug text-gray-800 transition-[opacity,background-color] dark:text-gray-100",
        tone === "selected" && "border-blue-600 bg-blue-100 shadow-lg ring-2 ring-blue-500 dark:bg-blue-900",
        tone === "reach" && "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50",
        tone === "out" && "border-gray-200 bg-gray-100 opacity-40 grayscale dark:border-gray-700 dark:bg-slate-800",
        tone === "normal" && "border-gray-200 bg-white hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900",
        tone === "fixed" && "border-gray-200 bg-gray-50 hover:border-blue-400 dark:border-gray-700 dark:bg-slate-800",
        // A title game already played: green outline for the winner, red for
        // the loser (user, 2026-12-05); a picked card keeps its blue.
        // (an inset ring: the card's border doesn't show inside the ballot's card)
        tone !== "selected" && entry.played === "W" && "ring-2 ring-green-500 ring-inset",
        tone !== "selected" && entry.played === "L" && "ring-2 ring-red-500 ring-inset",
      )}
    >
      <div className="relative mb-1 flex justify-center pt-0.5">
        {corner != null && (
          <span title={cornerTitle} className="absolute top-0 left-0 text-[10px] font-bold text-slate-600 dark:text-slate-300">
            {corner}
          </span>
        )}
        <TeamLogo logoUrl={entry.logo_url} teamName={entry.team_name} size={28} noLink showTooltip={false} />
        <span
          className={cn(
            "absolute top-0 right-0 rounded px-0.5 text-[9px] font-bold",
            entry.result === "W" && "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
            entry.result === "L" && "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
            !entry.result && "font-normal text-gray-400",
          )}
        >
          {/* A played game shows its real result. */}
          {entry.played ? (entry.played === "W" ? "Won" : "Lost") : (entry.result ?? "idle")}
        </span>
      </div>
      {stats ? (
        <>
          <StatLine label="Rec">{stats.wins}-{stats.losses}</StatLine>
          <StatLine label="Rank">{rankText(stats).text === "FCS" ? "–" : rankText(stats).text}</StatLine>
          <StatLine label="Rtg">{stats.rating_rank != null ? `#${stats.rating_rank}` : "–"}</StatLine>
          <StatLine label="SOR">{stats.sor_rank != null ? `#${stats.sor_rank}` : "–"}</StatLine>
          <StatLine label="SOS">{stats.sos_rank != null ? `#${stats.sos_rank}` : "–"}</StatLine>
          <StatLine label="TWV">{fmt(stats.twv)}</StatLine>
          <StatLine label="TWV*">{fmt(stats.twv_no_cg_loss)}</StatLine>
          <OpponentLogos label="Top wins" list={stats.top_wins} />
          <OpponentLogos label="Losses" list={stats.loss_list} />
        </>
      ) : null}
    </div>
  );
}
