"use client";

// /football/cfpseeding: visitors rank the conference-title-game results
// (all entries at once, as stat cards: pick one, drag it), the backend
// stores the ballot and returns each team's seed odds. Ballot rules:
// src/lib/cfp-seeding.ts; backend app/api/football/cfp_seeding.py.

import BallotBoard from "@/components/features/football/cfp-seeding/BallotBoard";
import GuidedBallot from "@/components/features/football/cfp-seeding/GuidedBallot";
import LadderRow from "@/components/features/football/cfp-seeding/LadderRow";
import LadderBoard from "@/components/features/football/cfp-seeding/LadderBoard";
import BracketPicker from "@/components/features/football/cfp-seeding/BracketPicker";
import TeamSummary from "@/components/features/football/cfp-seeding/TeamSummary";
import { EntryChip } from "@/components/features/football/cfp-seeding/EntryChip";
import SeedingTable from "@/components/features/football/whatif/SeedingTable";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import {
  useCfpSeedingBallot,
  useCfpSeedingCrowd,
  useSubmitCfpSeeding,
  type CfpSeedRow,
  type CfpSeedingEntry,
} from "@/hooks/useFootballCfpSeeding";
import { formatSeedRange, isValidOrder, seedRanges, type BallotRules } from "@/lib/cfp-seeding";
import type { TitleSeedRow } from "@/types/football";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

// Crowd totals stay hidden until switched on here (?crowd=1 previews them).
const SHOW_CROWD = false;
const CLIENT_ID_KEY = "cfpSeedingClientId";
const savedKey = (ballot: string) => `cfpSeeding:${ballot}`;
const VIEW_KEY = "cfpSeedingView";
// "simple" is the ladder (the stored value predates the name).
type View = "guided" | "simple" | "detailed";
const VIEWS: readonly View[] = ["guided", "simple", "detailed"];

interface Saved {
  order: string[];
  g5Order: string[];
  rows: CfpSeedRow[];
}

function clientId(): string {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

function toTableRows(rows: CfpSeedRow[]): TitleSeedRow[] {
  return rows
    .filter((r) => r.in_field > 0)
    .map((r, i) => ({
      team_id: i + 1,
      team_name: r.team_name,
      conference: r.conference ?? "",
      logo_url: r.logo_url ?? "/images/team_logos/default.png",
      in_title_game: true,
      title_current: 0,
      title_whatif: null,
      seeds_current: r.seeds,
      seeds_whatif: null,
      avg_seed_current: r.avg_seed,
      avg_seed_whatif: null,
    }));
}

const LEGEND = (
  <p className="text-[11px] text-gray-500 dark:text-gray-400">
    Ranks: <span className="text-blue-600 dark:text-blue-400">#1–25</span> CFP ranking,{" "}
    <span className="text-gray-400">#26+</span> composite rating order;{" "}
    <span className="rounded bg-amber-100 px-0.5 ring-1 ring-amber-400 dark:bg-amber-900/60">ringed</span> = title
    game. The number in each card&apos;s corner is the seeds it can get with your order (3/4 = seed 3 or 4,
    3-5 = seeds 3 to 5), depending on the other title games. Rtg = rank in our composite rating; SOR / SOS = ESPN strength of record / schedule ranks (current);
    TWV includes each card&apos;s title-game result, TWV* leaves out a title-game loss. Hover a logo for the name.
  </p>
);

/** testPage: /football/cfpseedingtest, which adds the guided questions
 *  (the default there) and the ladder; /football/cfpseeding has only the
 *  stat cards. */
export default function FootballCfpSeedingContent({ testPage = false }: { testPage?: boolean }) {
  const searchParams = useSearchParams();
  const showCrowd = SHOW_CROWD || searchParams.get("crowd") === "1";
  const { data: ballot, isLoading, error } = useCfpSeedingBallot();
  const crowd = useCfpSeedingCrowd(showCrowd);
  const submit = useSubmitCfpSeeding();

  // The visitor's orders; null = the starting order.
  const [orderState, setOrder] = useState<string[] | null>(null);
  const [g5State, setG5Order] = useState<string[] | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  // The Seeds 1-11 entry picked on the main page: shared by the sideways
  // ladder and the stat cards, so picking one highlights it in both.
  const [picked, setPicked] = useState<string | null>(null);
  // Logos only, or the stat cards; both edit the same order.
  const [viewState, setViewState] = useState<View>("guided");
  const view: View = testPage ? viewState : "detailed";
  useEffect(() => {
    if (!testPage) return;
    try {
      const stored = localStorage.getItem(VIEW_KEY) as View | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
      if (stored && VIEWS.includes(stored)) setViewState(stored);
    } catch {
      // No storage: stay on the default view.
    }
  }, [testPage]);
  const setView = (v: View) => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Not remembered; the view still changes.
    }
  };
  const order = useMemo(() => orderState ?? ballot?.entries.map((e) => e.id) ?? [], [orderState, ballot]);
  const g5Order = useMemo(() => g5State ?? ballot?.g5_entries.map((e) => e.id) ?? [], [g5State, ballot]);

  // A ballot already submitted from this browser (localStorage exists only
  // after hydration, so this can't be the initial state).
  const ballotId = ballot?.ballot;
  useEffect(() => {
    if (!ballotId) return;
    try {
      const raw = localStorage.getItem(savedKey(ballotId));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser storage once
      if (raw) setSaved(JSON.parse(raw) as Saved);
    } catch {
      // A bad saved copy just means starting over.
    }
  }, [ballotId]);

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

  const title = "CFP Seeding Ballot";
  if (error) {
    return (
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        <p className="text-sm text-red-600">The ballot couldn&apos;t load. Please refresh the page.</p>
      </PageLayoutWrapper>
    );
  }
  if (isLoading || !ballot || !mainRules || !g5Rules) {
    return <PageLayoutWrapper title={title} hideTitle isLoading>{null}</PageLayoutWrapper>;
  }

  // An order made under older rules (they're refetched while the page is
  // open) can't move or submit; say so and offer the new starting order.
  const rulesChanged =
    orderState !== null && !isValidOrder(order.filter((id) => byId.has(id)), mainRules);

  const submitOrders = (mainIds: string[], g5Ids: string[]) => {
    submit.mutate(
      { client_id: clientId(), order: mainIds, g5_order: g5Ids },
      {
        onSuccess: (result) => {
          const value = { order: mainIds, g5Order: g5Ids, rows: result.seed_rows };
          setSaved(value);
          localStorage.setItem(savedKey(ballot.ballot), JSON.stringify(value));
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  };
  const onSubmit = () => submitOrders(order, g5Order);
  // The guided questions finish with a whole ballot: it becomes the boards'
  // order too, then goes in.
  const onGuidedSubmit = (mainIds: string[], g5Ids: string[]) => {
    setOrder(mainIds);
    setG5Order(g5Ids);
    submitOrders(mainIds, g5Ids);
  };
  const reset = () => {
    setOrder(null);
    setG5Order(null);
  };
  // From the results: back to the board in the starting order, away from
  // the submitted ballot (which stays saved until a new one is submitted).
  const startOver = () => {
    reset();
    setSaved(null);
    submit.reset();
  };
  // Back to the ballot as it was submitted.
  const changeBallot = () => {
    if (saved) {
      // Cards removed since (a game was played) drop out; an order that no
      // longer fits the rules goes back to the starting order.
      const restore = (ids: string[], rules: BallotRules) => {
        const keep = ids.filter((id) => byId.has(id));
        return keep.length === rules.defaults.length && isValidOrder(keep, rules) ? keep : null;
      };
      setOrder(restore(saved.order.filter((id) => mainRules.defaults.includes(id)), mainRules));
      setG5Order(restore(saved.g5Order.filter((id) => g5Rules.defaults.includes(id)), g5Rules));
    }
    setSaved(null);
    submit.reset();
    // Changes are made on the ladder (the questions start from scratch).
    if (view === "guided") setView("simple");
  };
  const askAgain = () => {
    startOver();
    setView("guided");
  };

  return (
    <ErrorBoundary level="page">
      <PageLayoutWrapper title={title} hideTitle isLoading={false}>
        <div className="-mt-2 space-y-5 md:-mt-6">
          <div>
            <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
              CFP Seeding Ballot
            </h1>
            {testPage ? (
              <>
              <p className="mt-2 max-w-3xl text-sm text-gray-700 dark:text-gray-200">
                Rank teams the way you think the committee will after the conference championship games. Click a
                team and move it to the spot you think fits.
              </p>
              <p className="mt-1 max-w-3xl text-sm text-gray-600 dark:text-gray-300">
                Teams in a title game have two cards: the tag in the upper right shows whether the card is the team
                winning (W) or losing (L). When you pick a card, green shows its reasonable range; it can&apos;t go
                outside it.
              </p>
              </>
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
              </>
            )}
            <p className="mt-1 max-w-3xl text-sm text-gray-600 dark:text-gray-300">
              Submit your ballot to see your results below.
            </p>
          </div>


          {saved && (
            <section className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Your CFP seed odds</h2>
                <div className="flex flex-wrap gap-2">
                  {testPage && (
                    <button type="button" onClick={askAgain} className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600">
                      Answer the questions again
                    </button>
                  )}
                  <button type="button" onClick={changeBallot} className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600">
                    Change my ballot
                  </button>
                  <button
                    type="button"
                    onClick={startOver}
                    title="Back to the starting order"
                    className="rounded-md border border-gray-300 px-3 py-1 text-sm dark:border-gray-600"
                  >
                    Reset
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                % chance at each seed, from your ranking and our title-game odds.
              </p>
              <SeedingTable rows={toTableRows(saved.rows)} hasCalculated={false} />
              {testPage ? (
                <div>
                  <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">Your ballot</h3>
                  <LadderBoard order={saved.order} byId={byId} rules={mainRules} corners={cornersFor(saved.order)} />
                </div>
              ) : (
                <RankingList title="Your ranking" ids={saved.order} byId={byId} />
              )}
              <RankingList title="Your Group of 5 order" ids={saved.g5Order} byId={byId} />
            </section>
          )}

          {!saved && (
            <>
              {rulesChanged && (
                <div className="rounded-lg border border-solid border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
                  The ranking rules were updated, and your current order no longer fits them.{" "}
                  <button type="button" onClick={reset} className="font-semibold underline">
                    Start from the new order
                  </button>
                </div>
              )}
              {testPage && <ViewToggle view={view} onChange={setView} />}
              {view === "guided" ? (
                <section className="card">
                  <GuidedBallot
                    byId={byId}
                    rules={mainRules}
                    g5Rules={g5Rules}
                    games={ballot.games}
                    submitting={submit.isPending}
                    error={submit.error?.message ?? null}
                    onSubmit={onGuidedSubmit}
                  />
                </section>
              ) : (
                <>
                  <section className="card">
                    <h2 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">Seeds 1–11</h2>
                    {view === "simple" ? (
                      <LadderBoard order={order} byId={byId} rules={mainRules} corners={seedCorners} onChange={setOrder} />
                    ) : (
                      <>
                        {/* The main page shows the sideways ladder above the
                            stat cards; both edit the same order (user, 2026-12-02). */}
                        {!testPage && (
                          <div className="mb-4">
                            <LadderRow
                              order={order}
                              byId={byId}
                              rules={mainRules}
                              corners={seedCorners}
                              onChange={setOrder}
                              selected={picked}
                              onSelect={setPicked}
                            />
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Teams not playing sit on the line; title-game winners are above it, losers below. Tap a
                              logo, then a green + to move it there. The stat cards below follow the same order, and
                              a team picked in one is picked in the other.
                            </p>
                          </div>
                        )}
                        <BallotBoard
                          order={order}
                          byId={byId}
                          rules={mainRules}
                          stats={ballot.team_stats}
                          games={ballot.games}
                          corners={seedCorners}
                          onChange={setOrder}
                          {...(!testPage && { selected: picked, onSelect: setPicked })}
                        />
                      </>
                    )}
                    {/* Explanations go under the board (user, 2026-12-02). */}
                    {view === "simple" ? (
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Teams not playing sit on the line and stay put. Winners of a title game are on the left,
                        losers on the right. Tap a logo, then tap a green + to move it there (or use its arrows); its
                        other card is ringed. Seed = the seeds it can get with your order, depending on the other
                        title games. Hover a logo for the name; switch to Detailed for each team&apos;s stats.
                      </p>
                    ) : (
                      <>
                        <p className="mt-2 mb-1 text-xs text-gray-500 dark:text-gray-400">
                          Scroll sideways to see every team. Drag a picked card or use its arrows to move it.
                        </p>
                        {LEGEND}
                      </>
                    )}
                  </section>
                  <section className="card">
                    <h2 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">Seed 12: Group of 5</h2>
                    {view === "simple" ? (
                      <LadderBoard order={g5Order} byId={byId} rules={g5Rules} onChange={setG5Order} />
                    ) : (
                      <BallotBoard
                        order={g5Order}
                        byId={byId}
                        rules={g5Rules}
                        stats={ballot.team_stats}
                        games={ballot.games}
                        onChange={setG5Order}
                      />
                    )}
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      Rank the Group of 5 teams in title games. The highest one that wins its title game is
                      seed 12.
                    </p>
                  </section>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onSubmit}
                      disabled={submit.isPending}
                      className="rounded-md bg-blue-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {submit.isPending ? "Submitting…" : "Submit ballot"}
                    </button>
                    <button type="button" onClick={reset} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600">
                      Reset
                    </button>
                    {submit.error && <p className="text-sm text-red-600">{submit.error.message}</p>}
                  </div>
                </>
              )}
            </>
          )}

          {/* Summary and bracket follow the board (or the submitted ballot). */}
          <TeamSummary ballot={ballot} order={saved ? saved.order : order} g5Order={saved ? saved.g5Order : g5Order} byId={byId} />
          <BracketPicker ballot={ballot} order={saved ? saved.order : order} g5Order={saved ? saved.g5Order : g5Order} byId={byId} />

          {showCrowd && crowd.data && (
            <section className="card space-y-3">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
                Everyone&apos;s ballots ({crowd.data.ballots.toLocaleString()})
              </h2>
              {crowd.data.ballots > 0 && (
                <>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Seed odds averaged over every visitor&apos;s latest ballot.
                  </p>
                  <SeedingTable rows={toTableRows(crowd.data.seed_rows)} hasCalculated={false} />
                  <RankingList title="Consensus ranking (by average place)" ids={crowd.data.entries.map((e) => e.id)} byId={byId} />
                  <RankingList title="Consensus Group of 5 order" ids={crowd.data.g5_entries.map((e) => e.id)} byId={byId} />
                </>
              )}
            </section>
          )}
        </div>
      </PageLayoutWrapper>
    </ErrorBoundary>
  );
}

function RankingList({
  title,
  ids,
  byId,
}: {
  title: string;
  ids: readonly string[];
  byId: ReadonlyMap<string, CfpSeedingEntry>;
}) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-200">{title}</h3>
      <ol className="flex flex-wrap gap-1">
        {ids.map((id, i) => {
          const entry = byId.get(id);
          return entry ? (
            <li key={id} className="flex items-center gap-0.5 text-xs text-gray-400">
              <span>{i + 1}.</span>
              <EntryChip entry={entry} muted={entry.result === null} />
            </li>
          ) : null;
        })}
      </ol>
    </div>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const options: { value: View; label: string; hint: string }[] = [
    { value: "guided", label: "Questions", hint: "Answer a few questions, step by step" },
    { value: "simple", label: "Ladder", hint: "Logos on a line" },
    { value: "detailed", label: "Detailed", hint: "Stat cards" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-gray-600 dark:text-gray-300">View:</span>
      <div role="radiogroup" aria-label="Ballot view" className="inline-flex rounded-md border border-gray-300 p-0.5 dark:border-gray-600">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={view === o.value}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={
              view === o.value
                ? "rounded bg-blue-600 px-3 py-1 font-medium text-white"
                : "rounded px-3 py-1 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-slate-700"
            }
          >
            {o.label}
          </button>
        ))}
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">All three make the same ballot.</span>
    </div>
  );
}
