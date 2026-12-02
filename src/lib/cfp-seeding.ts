// Ballot rules for /football/cfpseeding (backend: app/api/football/cfp_seeding.py).
//
// A ballot is one ordered list of entries. The visitor places the movable
// entries (title-game results) one row at a time, in starting order. Each
// row's entry can go anywhere between the nearest already-placed entries
// above and below it, as long as afterwards every entry is still within
// `maxMove` spots of its starting place and every win entry is ahead of the
// same team's loss entry. Entries that aren't movable (teams not playing)
// are never rows, but placed entries can pass them.

import type { CfpOpponent, CfpSeedingEntry, CfpSeedingGame, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";

export interface BallotRules {
  /** Entry ids in starting order. */
  defaults: readonly string[];
  maxMove: number;
  /** [ahead, behind] pairs that must keep that order. */
  pairs: readonly (readonly [string, string])[];
}

export function moveEntry(order: readonly string[], from: number, to: number): string[] {
  const next = [...order];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function isValidOrder(order: readonly string[], rules: BallotRules): boolean {
  const pos = new Map(order.map((id, i) => [id, i]));
  for (let i = 0; i < rules.defaults.length; i++) {
    const at = pos.get(rules.defaults[i]);
    if (at === undefined || Math.abs(at - i) > rules.maxMove) return false;
  }
  return rules.pairs.every(([a, b]) => (pos.get(a) ?? 0) < (pos.get(b) ?? 0));
}

/** The spots (indexes in `order`) the entry can move to. Always includes
 *  its current spot when the order is valid. */
export function allowedSpots(
  order: readonly string[],
  id: string,
  placed: ReadonlySet<string>,
  rules: BallotRules,
): number[] {
  const cur = order.indexOf(id);
  let lo = 0;
  for (let i = cur - 1; i >= 0; i--) {
    if (placed.has(order[i])) {
      lo = i + 1;
      break;
    }
  }
  let hi = order.length - 1;
  for (let i = cur + 1; i < order.length; i++) {
    if (placed.has(order[i])) {
      hi = i - 1;
      break;
    }
  }
  const spots: number[] = [];
  for (let to = lo; to <= hi; to++) {
    if (to === cur || isValidOrder(moveEntry(order, cur, to), rules)) spots.push(to);
  }
  return spots;
}

const byRatingRank = (a: CfpOpponent, b: CfpOpponent) =>
  (a.rating_rank ?? 999) - (b.rating_rank ?? 999);

/** A team's stats as they'd be with this entry's title-game result: a W
 *  entry adds the win to the record and its top wins (re-sorted, best 3),
 *  an L entry adds the loss to the record and its losses. Unchanged for a
 *  team not playing, and once the game is played (the backend's stats then
 *  already count it). */
export function entryStats(
  entry: CfpSeedingEntry,
  stats: Record<string, CfpTeamStats> | undefined,
  games: readonly CfpSeedingGame[],
): CfpTeamStats | undefined {
  const base = stats?.[entry.team_name];
  if (!base || !entry.result || entry.played) return base;
  const game = games.find((g) => g.team === entry.team_name || g.opponent === entry.team_name);
  if (!game) return base;
  const oppName = game.team === entry.team_name ? game.opponent : game.team;
  const oppStats = stats?.[oppName];
  const opp: CfpOpponent = {
    team_name: oppName,
    rating_rank: oppStats?.rating_rank ?? null,
    cfp_rank: oppStats?.cfp_rank ?? null,
    logo_url: oppStats?.logo_url,
    title: true,
  };
  if (entry.result === "W") {
    return {
      ...base,
      wins: base.wins + 1,
      top_wins: [...base.top_wins, opp].sort(byRatingRank).slice(0, 3),
    };
  }
  return { ...base, losses: base.losses + 1, loss_list: [...base.loss_list, opp].sort(byRatingRank) };
}
