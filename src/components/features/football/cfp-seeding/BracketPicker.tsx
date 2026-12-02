"use client";

// Under the CFP seeding ballot: pick each title game's winner and see the
// 12-team bracket your ranking gives (src/lib/cfp-seeding.ts fieldFor).
// Picks start on the favorite; a played game is fixed to its result.

import TeamLogo from "@/components/ui/TeamLogo";
import type { CfpSeedingBallot, CfpSeedingEntry, CfpSeedingGame } from "@/hooks/useFootballCfpSeeding";
import { FIRST_ROUND, fieldFor } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

const DEFAULT_LOGO = "/images/team_logos/default.png";

function favorite(g: CfpSeedingGame): string {
  return g.winner ?? (g.team_prob >= 50 ? g.team : g.opponent);
}

export default function BracketPicker({
  ballot,
  order,
  g5Order,
  byId,
}: {
  ballot: CfpSeedingBallot;
  order: readonly string[];
  g5Order: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
}) {
  const logoOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of [...ballot.entries, ...ballot.g5_entries]) m.set(e.team_name, e.logo_url);
    return m;
  }, [ballot]);
  // {team listed first in the game: picked winner}
  const [picks, setPicks] = useState<Record<string, string>>({});
  const pickOf = (g: CfpSeedingGame) => g.winner ?? picks[g.team] ?? favorite(g);
  const allPicks = Object.fromEntries(ballot.games.map((g) => [g.team, pickOf(g)]));
  const field = fieldFor(order, g5Order, byId, ballot.games, allPicks);

  const logo = (team: string, size = 18) => (
    <TeamLogo logoUrl={logoOf.get(team) ?? DEFAULT_LOGO} teamName={team} size={size} noLink showTooltip={false} />
  );
  const seeded = (seed: number) => {
    const team = field[seed - 1];
    return (
      <span className="flex items-center gap-1.5">
        <span className="w-5 text-right text-[11px] font-semibold text-gray-500">{seed}</span>
        {team ? (
          <>
            {logo(team)}
            <span className="truncate">{team}</span>
          </>
        ) : (
          <span className="text-gray-400">–</span>
        )}
      </span>
    );
  };

  const gameRow = (g: CfpSeedingGame) => {
    const pick = pickOf(g);
    const button = (team: string) => (
      <button
        type="button"
        disabled={!!g.winner}
        aria-pressed={pick === team}
        onClick={() => setPicks((p) => ({ ...p, [g.team]: team }))}
        className={cn(
          "flex items-center gap-1 rounded border px-2 py-1 text-xs disabled:cursor-default",
          pick === team
            ? "border-blue-500 bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950 dark:text-blue-100"
            : "border-gray-200 text-gray-500 hover:border-blue-300 dark:border-gray-600",
        )}
      >
        {logo(team, 16)}
        {team}
      </button>
    );
    return (
      <div key={g.team} className="flex flex-wrap items-center gap-1.5">
        <span className="w-24 text-[11px] text-gray-500 dark:text-gray-400">{g.conference}</span>
        {button(g.team)}
        {button(g.opponent)}
        {g.winner && <span className="text-[11px] text-gray-500">final</span>}
      </div>
    );
  };

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Pick the winners: your bracket</h2>
        <button
          type="button"
          onClick={() => setPicks({})}
          className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600"
        >
          Favorites
        </button>
      </div>
      <div className="grid gap-x-6 gap-y-1.5 md:grid-cols-2">
        <div className="space-y-1.5">{ballot.games.filter((g) => g.group === "main").map(gameRow)}</div>
        <div className="space-y-1.5">{ballot.games.filter((g) => g.group === "g5").map(gameRow)}</div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
          Bracket from your ranking
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FIRST_ROUND.map((r) => (
            <div key={r.plays} className="rounded-lg border border-gray-200 p-2 text-sm dark:border-gray-600">
              <div className="mb-1 text-[11px] text-gray-500 dark:text-gray-400">First round (at #{r.hi})</div>
              {seeded(r.hi)}
              {seeded(r.lo)}
              <div className="mt-2 mb-1 text-[11px] text-gray-500 dark:text-gray-400">Winner plays (bye)</div>
              {seeded(r.plays)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
