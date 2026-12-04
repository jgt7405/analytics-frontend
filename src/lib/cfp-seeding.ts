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

const CLIENT_ID_KEY = "cfpSeedingClientId";

/** This browser's random id for CFP seeding ballots and survey answers
 *  (kept in localStorage; no other identifier is sent). */
export function cfpClientId(): string {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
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

export interface TeamSummary {
  /** Chance of each seed (index 0 = seed 1). */
  seeds: number[];
  /** Chance of making the field. */
  inField: number;
  /** Possible first opponents: `paired` = in the team's bracket slot (for a
   *  1-4 seed, either team of the first-round game feeding it), `plays` =
   *  the two actually meet in the team's next game. Biggest `plays` first. */
  opponents: { team: string; paired: number; plays: number; playsBySeed: number[] }[];
}

/** The CFP bracket's first games for a seed: 5-12 play 12-5 (5 v 12, 6 v 11,
 *  7 v 10, 8 v 9, at the higher seed); 1-4 have a bye and play the winner of
 *  8 v 9, 7 v 10, 6 v 11 or 5 v 12. */
function firstGame(seed: number): { opponent: number } | { hi: number; lo: number } {
  if (seed >= 5) return { opponent: 17 - seed };
  return { hi: 9 - seed, lo: 8 + seed };
}

/** Seed odds and first-opponent odds for one team with this ballot: every
 *  combination of title-game winners (weighted by the model's odds; played
 *  games use their result), the G5 winner ranked highest as seed 12, and
 *  first-round games won by the site's logistic (home = higher seed). */
/** Every combination of winners for these games, with its chance (played
 *  games use their result) and each team's result. */
function gameOutcomes(list: readonly CfpSeedingGame[]) {
  const out: { p: number; result: Map<string, "W" | "L"> }[] = [];
  for (let mask = 0; mask < 1 << list.length; mask++) {
    let p = 1;
    const result = new Map<string, "W" | "L">();
    list.forEach((g, i) => {
      const teamWins = (mask & (1 << i)) === 0;
      const pTeam = g.winner ? (g.winner === g.team ? 1 : 0) : g.team_prob / 100;
      p *= teamWins ? pTeam : 1 - pTeam;
      result.set(g.team, teamWins ? "W" : "L");
      result.set(g.opponent, teamWins ? "L" : "W");
    });
    if (p > 0) out.push({ p, result });
  }
  return out;
}

/** Every possible 12-team field (seed 1 first) with its chance: each
 *  combination of Power-conference title-game winners gives seeds 1-11
 *  from the ranking, and the G5 winner ranked highest is seed 12. */
export function possibleFields(
  order: readonly string[],
  g5Order: readonly string[],
  byId: ReadonlyMap<string, CfpSeedingEntry>,
  games: readonly CfpSeedingGame[],
): { p: number; field: string[] }[] {
  const g5Champ = new Map<string, number>();
  for (const { p, result } of gameOutcomes(games.filter((g) => g.group === "g5"))) {
    const champ = g5Order.map((id) => byId.get(id)?.team_name).find((t) => t && result.get(t) === "W");
    if (champ) g5Champ.set(champ, (g5Champ.get(champ) ?? 0) + p);
  }
  const fields: { p: number; field: string[] }[] = [];
  for (const { p: pm, result } of gameOutcomes(games.filter((g) => g.group === "main"))) {
    const top11 = order
      .map((id) => byId.get(id))
      .filter((e): e is CfpSeedingEntry => !!e && (e.result === null || result.get(e.team_name) === e.result))
      .map((e) => e.team_name);
    for (const [champ, pg] of g5Champ) fields.push({ p: pm * pg, field: [...top11, champ] });
  }
  return fields;
}

/** {team: chance of each seed (index 0 = seed 1)} for every team that can
 *  make the field. */
export function seedMatrix(fields: readonly { p: number; field: string[] }[]): Map<string, number[]> {
  const out = new Map<string, number[]>();
  for (const { p, field } of fields) {
    field.forEach((team, i) => {
      if (!out.has(team)) out.set(team, Array(12).fill(0) as number[]);
      out.get(team)![i] += p;
    });
  }
  return out;
}

export function teamSummary(
  team: string,
  order: readonly string[],
  g5Order: readonly string[],
  byId: ReadonlyMap<string, CfpSeedingEntry>,
  games: readonly CfpSeedingGame[],
  ratings: Readonly<Record<string, number>> | undefined,
  model: { home_logit: number; slope: number } | undefined,
): TeamSummary {
  const homeWin = (home: string, away: string) => {
    const a = ratings?.[home];
    const b = ratings?.[away];
    if (a == null || b == null || !model) return 0.5;
    return 1 / (1 + Math.exp(-(model.home_logit + model.slope * (a - b))));
  };

  const seeds = Array(12).fill(0) as number[];
  const paired = new Map<string, number>();
  const plays = new Map<string, number>();
  // Chance they play, split by this team's seed (index 0 = seed 1).
  const playsBySeed = new Map<string, number[]>();
  const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);
  const addAt = (k: string, seed: number, v: number) => {
    if (!playsBySeed.has(k)) playsBySeed.set(k, Array(12).fill(0) as number[]);
    playsBySeed.get(k)![seed - 1] += v;
  };
  for (const { p, field } of possibleFields(order, g5Order, byId, games)) {
    const s = field.indexOf(team) + 1;
    if (s === 0) continue;
    seeds[s - 1] += p;
    const g = firstGame(s);
    if ("opponent" in g) {
      const opp = field[g.opponent - 1];
      if (opp) {
        add(paired, opp, p);
        add(plays, opp, p);
        addAt(opp, s, p);
      }
    } else {
      const hi = field[g.hi - 1];
      const lo = field[g.lo - 1];
      if (hi && lo) {
        const pHi = homeWin(hi, lo);
        add(paired, hi, p);
        add(paired, lo, p);
        add(plays, hi, p * pHi);
        add(plays, lo, p * (1 - pHi));
        addAt(hi, s, p * pHi);
        addAt(lo, s, p * (1 - pHi));
      }
    }
  }
  const opponents = [...paired.keys()]
    .map((t) => ({
      team: t,
      paired: paired.get(t) ?? 0,
      plays: plays.get(t) ?? 0,
      playsBySeed: playsBySeed.get(t) ?? (Array(12).fill(0) as number[]),
    }))
    .sort((a, b) => b.plays - a.plays);
  return { seeds, inField: seeds.reduce((a, b) => a + b, 0), opponents };
}

/** The 12-team field (seed 1 first) for picked title-game winners: the
 *  ballot's entries that happen, in order (seeds 1-11), then the G5 team
 *  ranked highest that won (seed 12). picks: {team: winner of its game}. */
export function fieldFor(
  order: readonly string[],
  g5Order: readonly string[],
  byId: ReadonlyMap<string, CfpSeedingEntry>,
  games: readonly CfpSeedingGame[],
  picks: Readonly<Record<string, string>>,
): string[] {
  const result = new Map<string, "W" | "L">();
  for (const g of games) {
    const winner = g.winner ?? picks[g.team];
    if (!winner) continue;
    result.set(g.team, winner === g.team ? "W" : "L");
    result.set(g.opponent, winner === g.opponent ? "W" : "L");
  }
  const top11 = order
    .map((id) => byId.get(id))
    .filter((e): e is CfpSeedingEntry => !!e && (e.result === null || result.get(e.team_name) === e.result))
    .map((e) => e.team_name);
  const champ = g5Order.map((id) => byId.get(id)?.team_name).find((t) => t && result.get(t) === "W");
  return champ ? [...top11, champ] : top11;
}

/** First-round games (higher seed first) and which bye seed each winner plays. */
export const FIRST_ROUND: readonly { hi: number; lo: number; plays: number }[] = [
  { hi: 8, lo: 9, plays: 1 },
  { hi: 5, lo: 12, plays: 4 },
  { hi: 6, lo: 11, plays: 3 },
  { hi: 7, lo: 10, plays: 2 },
];
