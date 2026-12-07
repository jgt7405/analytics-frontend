// JThom win probabilities for the bowl picks entry sheet, matched by team
// name from the football future-games list (WhatIfGame). The sheet's team
// names come from published schedules, so they are compared loosely.

import type { WhatIfGame } from "@/types/football";

const ALIASES: Record<string, string> = {
  miamifl: "miami",
  pittsburgh: "pitt",
  connecticut: "uconn",
  centralflorida: "ucf",
  southernmethodist: "smu",
  louisianastateuniversity: "lsu",
  texassanantonio: "utsa",
  nevadalasvegas: "unlv",
  louisianalafayette: "louisiana",
  appstate: "appalachianstate",
  middletennesseestate: "middletennessee",
  jacksonvillest: "jacksonvillestate",
  sandiegost: "sandiegostate",
};

/** Lowercase letters and digits only, with common alternate names folded. */
export function teamKey(name: string): string {
  const key = name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
  return ALIASES[key] ?? key;
}

/**
 * Each team's JThom win probability (0-1) for the game between `team1` and
 * `team2`, or null when the future-games list doesn't have it.
 */
export function matchupProbability(
  team1: string,
  team2: string,
  games: readonly WhatIfGame[] | undefined,
): { team1: number; team2: number } | null {
  if (!games) return null;
  const a = teamKey(team1);
  const b = teamKey(team2);
  for (const game of games) {
    const home = teamKey(game.home_team);
    const away = teamKey(game.away_team);
    if (home === a && away === b) return { team1: game.home_probability, team2: game.away_probability };
    if (home === b && away === a) return { team1: game.away_probability, team2: game.home_probability };
  }
  return null;
}
