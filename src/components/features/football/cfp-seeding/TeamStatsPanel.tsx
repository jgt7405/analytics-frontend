"use client";

// The active ballot row's resume comparison: one card per team (the row's
// team first, then the teams it can be placed among), each stat on its own
// line going down the card. Opponents show their CFP rank when the
// committee ranks them, otherwise their rating rank.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpOpponent, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";
import { cn } from "@/lib/utils";

const fmt = (v: number | null, digits = 2) => (v == null ? "–" : v.toFixed(digits));

function Opponent({ o }: { o: CfpOpponent }) {
  const rank = o.cfp_rank != null ? `CFP ${o.cfp_rank}` : o.rating_rank != null ? `Rtg ${o.rating_rank}` : "FCS";
  return (
    <li className="flex justify-between gap-2">
      <span className="truncate">{o.team_name}</span>
      <span className={cn("shrink-0", o.cfp_rank != null ? "text-blue-600 dark:text-blue-400" : "text-gray-400")}>
        {rank}
      </span>
    </li>
  );
}

function Stat({ label, title, children }: { label: string; title?: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 border-b border-gray-100 py-1 dark:border-gray-700" title={title}>
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium text-gray-800 dark:text-gray-100">{children}</span>
    </div>
  );
}

function OpponentBlock({ label, list }: { label: string; list: CfpOpponent[] }) {
  return (
    <div className="pt-1.5">
      <div className="mb-0.5 text-gray-500 dark:text-gray-400">{label}</div>
      {list.length ? (
        <ul className="list-none space-y-0.5 pl-0">
          {list.map((o, i) => (
            <Opponent key={`${o.team_name}-${i}`} o={o} />
          ))}
        </ul>
      ) : (
        <span className="text-gray-400">None</span>
      )}
    </div>
  );
}

export default function TeamStatsPanel({
  teams,
  stats,
  logos,
  highlight,
}: {
  /** Team names, the row's team first. */
  teams: string[];
  stats: Record<string, CfpTeamStats>;
  logos: ReadonlyMap<string, string>;
  highlight: string;
}) {
  const rows = teams.filter((t) => stats[t]);
  if (!rows.length) return null;
  return (
    <ul className="grid list-none grid-cols-1 gap-2 pl-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rows.map((team) => {
        const s = stats[team];
        return (
          <li
            key={team}
            className={cn(
              "rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-600 dark:bg-slate-900",
              team === highlight && "border-blue-400 bg-blue-50 ring-1 ring-blue-300 dark:border-blue-700 dark:bg-blue-950/40",
            )}
          >
            <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-gray-800 dark:text-gray-100">
              <TeamLogo logoUrl={logos.get(team) ?? "/images/team_logos/default.png"} teamName={team} size={20} noLink showTooltip={false} />
              {team}
            </div>
            <Stat label="Record">{s.wins}-{s.losses}</Stat>
            <Stat label="CFP rank">{s.cfp_rank ?? "–"}</Stat>
            <Stat label="Rating" title="Composite rating (rank among FBS teams)">
              {fmt(s.rating)} <span className="font-normal text-gray-400">(#{s.rating_rank ?? "–"})</span>
            </Stat>
            <Stat label="TWV" title="True Win Value: wins above what the 12th-rated team would have against the same schedule">
              {fmt(s.twv)}
            </Stat>
            <Stat label="CFP TWV" title="CFP TWV: wins priced against the 50th-rated team, losses against the top-rated team">
              {fmt(s.cfp_twv)}
            </Stat>
            <OpponentBlock label="Top 3 wins" list={s.top_wins} />
            <OpponentBlock label="Losses" list={s.loss_list} />
          </li>
        );
      })}
    </ul>
  );
}
