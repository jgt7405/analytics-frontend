// Ballot rules for /football/cfpseeding (backend: app/api/football/cfp_seeding.py).
//
// A ballot is one ordered list of entries. The visitor picks any entry (a
// title-game result or a team not playing) and moves it to any spot where,
// afterwards, every (ahead, behind) pair is still in order (for seeds 1-11
// the backend's main_pairs: W ahead of L, Georgia W first and the per-entry
// move-down limits) and, when `maxMove` is set, every entry is within that
// many spots of its starting place.
// (allowedSpots' `placed` set, entries the move can't pass, is empty on the
// page today.)

import type { CfpOpponent, CfpSeedingEntry, CfpSeedingGame, CfpTeamStats } from "@/hooks/useFootballCfpSeeding";

export interface BallotRules {
  /** Entry ids in starting order. */
  defaults: readonly string[];
  /** null: no distance limit (the pairs alone set the range). */
  maxMove: number | null;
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
    if (at === undefined) return false;
    if (rules.maxMove != null && Math.abs(at - i) > rules.maxMove) return false;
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

/** Strongest opponent first, by rank (CFP 1-25, then composite rating
 *  order); FCS teams last. Same order as the backend's team_stats. */
export const strongestFirst = (a: CfpOpponent, b: CfpOpponent) =>
  (a.rank ?? 10_000) - (b.rank ?? 10_000);

/** A team's stats as they'd be with this entry's title-game result: a W
 *  entry adds the win to the record, its TWV and its top wins (best first,
 *  top 3), an L entry adds the loss to the record, its TWV and its losses
 *  (worst first). twv_no_cg_loss is the TWV without the title-game loss. Unchanged for a
 *  team not playing, and once the game is played (the backend's stats then
 *  already count it). */
export function entryStats(
  entry: CfpSeedingEntry,
  stats: Record<string, CfpTeamStats> | undefined,
  games: readonly CfpSeedingGame[],
): CfpTeamStats | undefined {
  const found = stats?.[entry.team_name];
  if (!found) return undefined;
  const base = { ...found, twv_no_cg_loss: found.twv_no_cg_loss ?? found.twv };
  if (!entry.result || entry.played) return base;
  const game = games.find((g) => g.team === entry.team_name || g.opponent === entry.team_name);
  if (!game) return base;
  const add = (twv: number | null, delta: number | null | undefined) =>
    twv == null || delta == null ? twv : Math.round((twv + delta) * 100) / 100;
  const oppName = game.team === entry.team_name ? game.opponent : game.team;
  const oppStats = stats?.[oppName];
  const opp: CfpOpponent = {
    team_name: oppName,
    rank: oppStats?.rank ?? null,
    rating_rank: oppStats?.rating_rank ?? null,
    cfp_rank: oppStats?.cfp_rank ?? null,
    logo_url: oppStats?.logo_url,
    title: true,
  };
  if (entry.result === "W") {
    const twv = add(base.twv, base.title_twv_win);
    return {
      ...base,
      twv,
      twv_no_cg_loss: twv,
      wins: base.wins + 1,
      top_wins: [...base.top_wins, opp].sort(strongestFirst).slice(0, 3),
    };
  }
  return {
    ...base,
    twv: add(base.twv, base.title_twv_loss),
    losses: base.losses + 1,
    loss_list: [...base.loss_list, opp].sort((a, b) => strongestFirst(b, a)),
  };
}

/** Where a drop at `target` lands: the target itself when allowed,
 *  otherwise the furthest allowed spot toward it from `cur`. */
export function clampSpot(spots: readonly number[], cur: number, target: number): number {
  if (spots.includes(target)) return target;
  if (target > cur) return Math.max(cur, ...spots.filter((s) => s <= target));
  return Math.min(cur, ...spots.filter((s) => s >= target));
}

/** The seeds each entry can end up at with this order: every combination
 *  of title-game winners (only the real result for a game already played), keeping the entries that happen (a team not
 *  playing always; a W / L entry when its team has that result, so a W
 *  means its opponent's L), and counting the entries that happen ahead of
 *  it. Entries whose result never happens get an empty list. */
export function seedRanges(
  order: readonly string[],
  byId: ReadonlyMap<string, CfpSeedingEntry>,
  games: readonly (Pick<CfpSeedingGame, "team" | "opponent"> & { winner?: string | null })[],
): Map<string, number[]> {
  const seeds = new Map(order.map((id) => [id, new Set<number>()]));
  for (let mask = 0; mask < 1 << games.length; mask++) {
    const result = new Map<string, "W" | "L">();
    // A game already played has only its real result.
    const possible = games.every((g, i) => {
      const teamWins = (mask & (1 << i)) === 0;
      result.set(g.team, teamWins ? "W" : "L");
      result.set(g.opponent, teamWins ? "L" : "W");
      return !g.winner || g.winner === (teamWins ? g.team : g.opponent);
    });
    if (!possible) continue;
    let seed = 0;
    for (const id of order) {
      const entry = byId.get(id);
      if (!entry) continue;
      if (entry.result === null || result.get(entry.team_name) === entry.result) {
        seed += 1;
        seeds.get(id)!.add(seed);
      }
    }
  }
  return new Map([...seeds].map(([id, s]) => [id, [...s].sort((a, b) => a - b)]));
}

/** "3", "3/4" or "3-5" (empty when it never happens). */
export function formatSeedRange(seeds: readonly number[]): string {
  if (!seeds.length) return "–";
  if (seeds.length === 1) return String(seeds[0]);
  if (seeds.length === 2) return `${seeds[0]}/${seeds[1]}`;
  return `${seeds[0]}-${seeds[seeds.length - 1]}`;
}
