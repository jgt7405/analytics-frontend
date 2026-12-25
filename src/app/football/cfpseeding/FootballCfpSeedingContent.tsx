"use client";

// /football/cfpseeding: visitors rank the conference-title-game results on
// a ladder and stat cards; the seed odds, summary and bracket below follow
// the order live. Nothing is stored (user, 2026-12-05): each move is counted
// as a "feature" event for the site statistics page instead. Ballot rules:
// src/lib/cfp-seeding.ts; backend app/api/football/cfp_seeding.py.

import BallotBoard from "@/components/features/football/cfp-seeding/BallotBoard";
import LadderRow from "@/components/features/football/cfp-seeding/LadderRow";
import BracketPicker from "@/components/features/football/cfp-seeding/BracketPicker";
import TeamSummary from "@/components/features/football/cfp-seeding/TeamSummary";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useCfpSeedingBallot, type CfpSeedingBallot } from "@/hooks/useFootballCfpSeeding";
import { formatSeedRange, isValidOrder, seedRanges, type BallotRules } from "@/lib/cfp-seeding";
import { useMemo, useState } from "react";

/** Counts a use on the site statistics page (Feature usage). The tracker
 *  loads on first use, as elsewhere (PageTracker). */
function track(name: string) {
  void import("@/lib/usage-tracking")
    .then(({ trackFeature }) => trackFeature(name))
    .catch(() => undefined);
}

const legend = (locked: boolean) => (
  <p className="text-[11px] text-gray-500 dark:text-gray-400">
    Ranks: <span className="text-blue-600 dark:text-blue-400">#1–25</span> CFP ranking,{" "}
    <span className="text-gray-400">#26+</span> composite rating order;{" "}
    <span className="rounded bg-amber-100 px-0.5 ring-1 ring-amber-400 dark:bg-amber-900/60">ringed</span> = title
    game.{" "}
    {locked
      ? "The number in each card's corner is its seed."
      : "The number in each card's corner is the seeds it can get with your order (3/4 = seed 3 or 4, 3-5 = seeds 3 to 5), depending on the other title games."}{" "}
    Rtg = rank in our composite rating; SOR / SOS = ESPN strength of record / schedule ranks (current);
    TWV includes each card&apos;s title-game result, TWV* leaves out a title-game loss. Hover a logo for the name.
  </p>
);

export default function FootballCfpSeedingContent({ initialData }: { initialData?: CfpSeedingBallot }) {
  const { data: ballot, isLoading, error: queryError } = useCfpSeedingBallot(initialData);
  // A failed background refresh keeps what is already shown: only a fetch
  // with nothing to show is an error (a full-page error over server-rendered
  // data made Google file pages as soft 404s, 2026-12-13).
  const error = ballot ? null : queryError;

  // The visitor's orders; null = the starting order.
  const [orderState, setOrder] = useState<string[] | null>(null);
  const [g5State, setG5Order] = useState<string[] | null>(null);
  // The Seeds 1-11 entry picked on the main page: shared by the sideways
  // ladder and the stat cards, so picking one highlights it in both.
  const [picked, setPicked] = useState<string | null>(null);
  // Locked: every title game is played and the backend sends the
  // committee's final seeding, which can't be changed (user, 2026-12-07).
  const locked = ballot?.locked === true;
  const order = useMemo(
    () => (locked ? null : orderState) ?? ballot?.entries.map((e) => e.id) ?? [],
    [locked, orderState, ballot],
  );
  const g5Order = useMemo(() => g5State ?? ballot?.g5_entries.map((e) => e.id) ?? [], [g5State, ballot]);

  const byId = useMemo(
    () => new Map([...(ballot?.entries ?? []), ...(ballot?.g5_entries ?? [])].map((e) => [e.id, e])),
    [ballot],
  );
  const mainRules: BallotRules | null = useMemo(
    () =>
      ballot
        ? {
            defaults: ballot.entries.map((e) => e.id),
            // A backend from before the per-entry limits sends only max_move.
            maxMove: ballot.main_max_move !== undefined ? ballot.main_max_move : ballot.max_move,
            pairs: ballot.pairs ?? ballot.win_before_loss,
          }
        : null,
    [ballot],
  );
  const g5Rules: BallotRules | null = useMemo(
    () => (ballot ? { defaults: ballot.g5_entries.map((e) => e.id), maxMove: ballot.g5_max_move !== undefined ? ballot.g5_max_move : ballot.max_move, pairs: [] } : null),
    [ballot],
  );

  // Each Seeds 1-11 card's possible seeds with an order.
  const cornersFor = (ids: readonly string[]) => {
    const mainGames = (ballot?.games ?? []).filter((g) => g.group === "main");
    const ranges = seedRanges(ids, byId, mainGames);
    return new Map(
      [...ranges].map(([id, seeds]) => [
        id,
        {
          text: formatSeedRange(seeds),
          title: seeds.length ? `Possible seeds: ${seeds.join(", ")}` : "Can't happen (game already played)",
        },
      ]),
    );
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- cornersFor reads only ballot and byId
  const seedCorners = useMemo(() => cornersFor(order), [order, byId, ballot]);
  // Seed 12 is settled once the G5 team ranked first has won its title game:
  // the G5 order no longer matters, so it isn't asked for (user, 2026-12-05).
  const g5Decided = ballot?.g5_entries[0]?.played === "W";
  // ...and is shown as a fixed 12th team at the end of the ladder and cards.
  const seed12 =
    g5Decided && ballot
      ? { entry: ballot.g5_entries[0], corner: "12", title: `Seed 12: ${ballot.g5_entries[0].team_name} (decided)` }
      : undefined;

  const title = "CFP Seeding Ballot";
  const heading = (
    <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
      {locked ? "Final CFP Seeding" : title}
    </h1>
  );
  if (error) {
    return (
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        {heading}
        <p className="mt-2 text-sm text-red-600">The ballot couldn&apos;t load. Please refresh the page.</p>
      </PageLayoutWrapper>
    );
  }
  if (isLoading || !ballot || !mainRules || !g5Rules) {
    return <PageLayoutWrapper title={title} hideTitle isLoading><div className="-mt-2 min-h-screen md:-mt-6">{heading}</div></PageLayoutWrapper>;
  }

  // An order made under older rules (they're refetched while the page is
  // open) can't move; say so and offer the new starting order.
  const rulesChanged =
    !locked && orderState !== null && !isValidOrder(order.filter((id) => byId.has(id)), mainRules);

  const reset = () => {
    setOrder(null);
    setG5Order(null);
    track("CFP seeding: reset");
  };
  // A move on the ladder or the stat cards (counted separately).
  const moveOn = (where: "ladder" | "cards" | "G5 cards") => (next: string[]) => {
    (where === "G5 cards" ? setG5Order : setOrder)(next);
    track(`CFP seeding: move (${where})`);
  };
  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        <div className="-mt-2 space-y-5 md:-mt-6">
          <div>
            {heading}
            {locked ? (
              <p className="mt-2 max-w-3xl text-sm text-gray-700 dark:text-gray-200">
                The committee&apos;s final seeding after the conference championship games. The ladder and the
                stat cards show the 12 seeds in order; the Team summary and bracket below follow it.
              </p>
            ) : (
            <>
            <p className="mt-2 max-w-3xl text-sm text-gray-700 dark:text-gray-200">
              Rank teams the way you think the committee will after the conference championship games. Use
              either the ladder or the stat cards under it: they show the same order, and a change in one shows
              in the other.
            </p>
            <p className="mt-1 max-w-3xl text-sm text-gray-600 dark:text-gray-300">
              On the ladder, teams not playing sit on the line, title-game winners (W) above it and losers (L)
              below. Tap a team, then a green + to move it. On the stat cards, pick a card and drag it or use its
              arrows; green shows its reasonable range, and it can&apos;t go outside it. Teams in a title game
              have two spots, one for each result.
            </p>
            <p className="mt-1 max-w-3xl text-sm text-gray-600 dark:text-gray-300">
              Your seed odds show in the Team summary below and change as you move teams. Reset puts every
              team back where it started.
            </p>
            </>
            )}
          </div>

              {rulesChanged && (
                <div className="rounded-lg border border-solid border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
                  The ranking rules were updated, and your current order no longer fits them.{" "}
                  <button type="button" onClick={reset} className="font-semibold underline">
                    Start from the new order
                  </button>
                </div>
              )}
              <section className="card">
                <h2 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">
                  {locked ? "CFP Seeding Ladder" : "Your CFP Seeding Ladder"}
                </h2>
                {/* The sideways ladder sits above the stat cards; both edit
                    the same order (user, 2026-12-02). */}
                <div className="mb-4">
                  <LadderRow
                    order={order}
                    byId={byId}
                    rules={mainRules}
                    corners={seedCorners}
                    tail={seed12}
                    onChange={moveOn("ladder")}
                    selected={picked}
                    onSelect={setPicked}
                    locked={locked}
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {locked
                      ? "Teams that didn't play a title game sit on the line; title-game winners are above it, losers below."
                      : "Teams not playing sit on the line; title-game winners are above it, losers below. Tap a logo, then a green + to move it there. The stat cards below follow the same order, and a team picked in one is picked in the other."}
                  </p>
                </div>
                <BallotBoard
                  order={order}
                  byId={byId}
                  rules={mainRules}
                  stats={ballot.team_stats}
                  games={ballot.games}
                  corners={seedCorners}
                  tail={seed12}
                  onChange={moveOn("cards")}
                  selected={picked}
                  onSelect={setPicked}
                  locked={locked}
                />
                {/* Explanations go under the board (user, 2026-12-02). */}
                <p className="mt-2 mb-1 text-xs text-gray-500 dark:text-gray-400">
                  {locked
                    ? "Scroll sideways to see every team."
                    : "Scroll sideways to see every team. Drag a picked card or use its arrows to move it."}
                </p>
                {legend(locked)}
              </section>
              {!g5Decided && !locked && (
              <section className="card">
                <h2 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">Seed 12: Group of 5</h2>
                <BallotBoard
                  order={g5Order}
                  byId={byId}
                  rules={g5Rules}
                  stats={ballot.team_stats}
                  games={ballot.games}
                  onChange={moveOn("G5 cards")}
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Rank the Group of 5 teams in title games. The highest one that wins its title game is
                  seed 12.
                </p>
              </section>
              )}
              {!locked && (
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={reset} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600">
                  Reset
                </button>
              </div>
              )}

          {/* Summary and bracket follow the board. */}
          <TeamSummary ballot={ballot} order={order} g5Order={g5Order} byId={byId} />
          <BracketPicker ballot={ballot} order={order} g5Order={g5Order} byId={byId} />

        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}
