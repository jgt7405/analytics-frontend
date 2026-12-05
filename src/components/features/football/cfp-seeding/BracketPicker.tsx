"use client";

// Under the CFP seeding ballot: pick each title game's winner (the What If
// page's GameTile, same look) and see the 12-team bracket your ranking gives
// (src/lib/cfp-seeding.ts fieldFor). Picks start on the favorite. A played
// game is fixed to its result and isn't shown as a pick; neither are the G5
// games once seed 12 is decided (user, 2026-12-05).

import type { CfpSeedingBallot, CfpSeedingEntry, CfpSeedingGame } from "@/hooks/useFootballCfpSeeding";
import { fieldFor } from "@/lib/cfp-seeding";
import { useEffect, useMemo, useState } from "react";
import type { WhatIfGame } from "@/types/football";
import GameTile from "../whatif/GameTile";
import CfpBracket from "./CfpBracket";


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
  // Same dark-mode check as the What If page (its tiles take isDark).
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the browser's color scheme once
    setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);
  const pickOf = (g: CfpSeedingGame) => g.winner ?? picks[g.team] ?? favorite(g);
  const allPicks = Object.fromEntries(ballot.games.map((g) => [g.team, pickOf(g)]));
  const field = fieldFor(order, g5Order, byId, ballot.games, allPicks);

  // The What If page's picker tiles (GameTile): each title game as a
  // WhatIfGame, team ids by position (2i+1 = team, 2i+2 = opponent).
  const tiles = ballot.games.map((g, i) => {
    const game: WhatIfGame = {
      game_id: i + 1,
      date: "",
      home_team: g.team,
      away_team: g.opponent,
      home_team_id: 2 * i + 1,
      away_team_id: 2 * i + 2,
      home_team_logo: logoOf.get(g.team),
      away_team_logo: logoOf.get(g.opponent),
      home_probability: g.winner ? (g.winner === g.team ? 1 : 0) : g.team_prob / 100,
      away_probability: g.winner ? (g.winner === g.opponent ? 1 : 0) : 1 - g.team_prob / 100,
      completed: !!g.winner,
      conf_game: true,
      neutral_site: true,
    };
    return { g, game, selected: String(pickOf(g) === g.team ? 2 * i + 1 : 2 * i + 2) };
  });
  const onPick = (gameId: number, teamId: string) => {
    const g = ballot.games[gameId - 1];
    if (!g || g.winner) return; // a played game keeps its result
    setPicks((p) => ({ ...p, [g.team]: Number(teamId) === 2 * gameId - 1 ? g.team : g.opponent }));
  };
  // Seed 12 is settled once the G5 team ranked first has won its title game.
  const g5Decided = ballot.g5_entries[0]?.played === "W";
  const finals = ballot.games.filter((g) => g.winner);
  const tileGroup = (label: string, group: "main" | "g5") =>
    tiles.some((t) => t.g.group === group && !t.g.winner) && (
    <div>
      <div className="mb-1 px-1 text-xs font-bold text-gray-600 dark:text-gray-300">{label}</div>
      {/* Fixed-width tiles (the What If page's are sized by its narrow
          picker column; a full-width grid stretched them). */}
      <div className="flex flex-wrap gap-1.5">
        {tiles
          .filter((t) => t.g.group === group && !t.g.winner)
          .map((t) => (
            <div key={t.game.game_id} className="w-28" title={`${t.g.conference}${t.g.winner ? " (final)" : ""}`}>
              <div className="mb-0.5 text-center text-[10px] text-gray-500 dark:text-gray-400">{t.g.conference}</div>
              <GameTile game={t.game} selectedTeam={t.selected} isDark={isDark} onPick={onPick} />
            </div>
          ))}
      </div>
    </div>
  );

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
      <div className="space-y-3">
        {tileGroup("Power conference title games", "main")}
        {!g5Decided && tileGroup("Group of 5 title games", "g5")}
        {finals.length > 0 && (
          <p className="px-1 text-xs text-gray-500 dark:text-gray-400">
            Final:{" "}
            {finals
              .map((g) => `${g.conference}, ${g.winner} beat ${g.winner === g.team ? g.opponent : g.team}`)
              .join("; ")}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
          Bracket from your ranking
        </h3>
        <CfpBracket field={field} logoOf={logoOf} />
      </div>
    </section>
  );
}
