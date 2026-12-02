// The guided CFP seeding ballot on /football/cfpseedingtest: a series of
// questions that builds the same ballot order the boards edit.
//
// Teams not playing ("anchors", e.g. Notre Dame, Tennessee, BYU, Iowa) keep
// their starting order. Every other entry is a title-game card (W or L).
//  1. Question sets, one per anchor, top to bottom: "who should be ranked
//     higher: <anchor> or <card>?". A card is asked about every anchor
//     inside its range: the spots it can reach from the starting order
//     (the green range on the stat-card board, set by the backend's rules).
//     A question the rules or earlier answers already settle is skipped.
//  2. The answers put each card in a section between two anchors; the
//     visitor then orders each section, picking only cards whose required
//     predecessors (rules and answers) are already placed.
// Anything never asked keeps its starting side of each anchor.

import { allowedSpots, type BallotRules } from "./cfp-seeding";

export interface GuidedQuestion {
  card: string;
  anchor: string;
  /** Index of the anchor (= the question set). */
  set: number;
}

/** answers[key(card, anchor)] = true when the card is ranked higher. */
export type GuidedAnswers = Readonly<Record<string, boolean>>;
export const questionKey = (card: string, anchor: string) => `${card}|${anchor}`;

type Edges = Map<string, Set<string>>;

function addEdge(edges: Edges, a: string, b: string) {
  if (!edges.has(a)) edges.set(a, new Set());
  edges.get(a)!.add(b);
}

/** Is `a` required to be ahead of `b` (a path of "ahead" edges)? */
function reaches(edges: Edges, a: string, b: string): boolean {
  const seen = new Set<string>([a]);
  const stack = [a];
  while (stack.length) {
    for (const next of edges.get(stack.pop()!) ?? []) {
      if (next === b) return true;
      if (!seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  return false;
}

export interface GuidedState {
  anchors: string[];
  cards: string[];
  /** Per anchor: the questions still to show (answered or open), in order. */
  sets: GuidedQuestion[][];
  /** The first set with an unanswered question (sets.length when none). */
  firstOpenSet: number;
  /** Once every set is answered: the cards in each section (section s is
   *  above anchor s; the last is below the last anchor), starting order. */
  sections: string[][] | null;
  /** Is `a` required ahead of `b` (rules, anchors' order and answers)? */
  ahead: (a: string, b: string) => boolean;
}

/** Works out the questions from the rules and the answers so far. Answers
 *  are applied in question order; one that an earlier answer already
 *  settles is dropped (that question isn't shown any more). */
export function guidedState(
  rules: BallotRules,
  isAnchor: (id: string) => boolean,
  answers: GuidedAnswers,
): GuidedState {
  const order = rules.defaults;
  const anchors = order.filter(isAnchor);
  const cards = order.filter((id) => !isAnchor(id));
  const edges: Edges = new Map();
  for (const [a, b] of rules.pairs) addEdge(edges, a, b);
  for (let k = 1; k < anchors.length; k++) addEdge(edges, anchors[k - 1], anchors[k]);
  const ahead = (a: string, b: string) => reaches(edges, a, b);

  // Each card's range from the starting order: the furthest spots up and
  // down it can move to. Moving a card to spot `to` puts it behind an anchor
  // that started above it once to <= the anchor's index, and behind one that
  // started below it once to >= that index.
  const range = new Map(
    cards.map((id) => {
      const spots = allowedSpots(order, id, new Set(), rules);
      return [id, { top: Math.min(...spots), bottom: Math.max(...spots) }];
    }),
  );
  const inRange = (card: string, anchor: string) => {
    const c = order.indexOf(card);
    const a = order.indexOf(anchor);
    const { top, bottom } = range.get(card)!;
    return c < a ? bottom >= a : top <= a;
  };

  const sets: GuidedQuestion[][] = anchors.map(() => []);
  let firstOpenSet = anchors.length;
  for (let k = 0; k < anchors.length && firstOpenSet === anchors.length; k++) {
    const anchor = anchors[k];
    for (const card of cards) {
      if (!inRange(card, anchor) || ahead(card, anchor) || ahead(anchor, card)) continue;
      sets[k].push({ card, anchor, set: k });
      const answer = answers[questionKey(card, anchor)];
      if (answer === undefined) firstOpenSet = Math.min(firstOpenSet, k);
      else if (answer) addEdge(edges, card, anchor);
      else addEdge(edges, anchor, card);
    }
  }

  let sections: string[][] | null = null;
  if (firstOpenSet === anchors.length) {
    // Settle every card / anchor pair never asked: forced by the rules and
    // answers, or else its starting side.
    for (const card of cards) {
      for (const anchor of anchors) {
        if (ahead(card, anchor) || ahead(anchor, card)) continue;
        if (order.indexOf(card) < order.indexOf(anchor)) addEdge(edges, card, anchor);
        else addEdge(edges, anchor, card);
      }
    }
    sections = anchors.map(() => [] as string[]).concat([[]]);
    for (const card of cards) {
      const above = anchors.findIndex((a) => ahead(card, a));
      sections[above === -1 ? anchors.length : above].push(card);
    }
  }
  return { anchors, cards, sets, firstOpenSet, sections, ahead };
}

/** The cards that can go next in a section after `picked`: every card in
 *  the section it must follow is already picked. */
export function nextOptions(
  section: readonly string[],
  picked: readonly string[],
  ahead: (a: string, b: string) => boolean,
): string[] {
  const done = new Set(picked);
  return section.filter((c) => !done.has(c) && section.every((p) => p === c || done.has(p) || !ahead(p, c)));
}

/** `picked` cut back to its longest prefix that is still a valid start for
 *  the section (after answers change). */
export function validPrefix(
  section: readonly string[],
  picked: readonly string[],
  ahead: (a: string, b: string) => boolean,
): string[] {
  const out: string[] = [];
  for (const id of picked) {
    if (!nextOptions(section, out, ahead).includes(id)) break;
    out.push(id);
  }
  return out;
}

/** The picks still valid, then every spot after them that has only one
 *  possible card (filled in, since there's no choice to make). */
export function withForced(
  section: readonly string[],
  picked: readonly string[],
  ahead: (a: string, b: string) => boolean,
): string[] {
  const out = validPrefix(section, picked, ahead);
  for (;;) {
    const options = nextOptions(section, out, ahead);
    if (options.length !== 1) return out;
    out.push(options[0]);
  }
}

/** A section's whole order, or null while there is still a choice to make. */
export function completeSection(
  section: readonly string[],
  picked: readonly string[],
  ahead: (a: string, b: string) => boolean,
): string[] | null {
  const out = withForced(section, picked, ahead);
  return out.length === section.length ? out : null;
}

/** The full ballot order: section 0, anchor 0, section 1, anchor 1, ... */
export function assembleOrder(anchors: readonly string[], sectionOrders: readonly (readonly string[])[]): string[] {
  const out: string[] = [];
  sectionOrders.forEach((s, i) => {
    out.push(...s);
    if (i < anchors.length) out.push(anchors[i]);
  });
  return out;
}
