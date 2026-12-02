// Ballot rules for /football/cfpseeding (backend: app/api/football/cfp_seeding.py).
//
// A ballot is one ordered list of entries. The visitor places the movable
// entries (title-game results) one row at a time, in starting order. Each
// row's entry can go anywhere between the nearest already-placed entries
// above and below it, as long as afterwards every entry is still within
// `maxMove` spots of its starting place and every win entry is ahead of the
// same team's loss entry. Entries that aren't movable (teams not playing)
// are never rows, but placed entries can pass them.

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
